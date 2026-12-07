import type { ComponentProps } from "react";
import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Pager } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(1280, 800);
  window.history.replaceState(null, "", window.location.pathname);
});

const gettingStarted = { label: "Getting started", href: "#getting-started" };
const button = { label: "Button", href: "#button" };

test("a pager is a navigation landmark holding a link to the previous page and a link to the next page, each named by its direction and its page", async () => {
  const screen = await render(
    <Pager previous={gettingStarted} next={button} />,
  );
  const pager = screen.getByRole("navigation", {
    name: "Previous and next pages",
  });
  const previous = pager.getByRole("link", {
    name: "Previous Getting started",
  });
  const next = pager.getByRole("link", { name: "Next Button" });

  await expect.element(previous).toHaveAttribute("href", "#getting-started");
  await expect.element(previous).toHaveAttribute("rel", "prev");
  await expect.element(next).toHaveAttribute("href", "#button");
  await expect.element(next).toHaveAttribute("rel", "next");
  expect(screen.getByRole("link").elements()).toHaveLength(2);
});

test("a pager takes its landmark's name from the host", async () => {
  const screen = await render(
    <Pager name="Earlier and later chapters" next={button} />,
  );

  await expect
    .element(
      screen.getByRole("navigation", { name: "Earlier and later chapters" }),
    )
    .toBeVisible();
});

test("a pager on the first page holds only the link to the next page", async () => {
  const screen = await render(<Pager next={button} />);

  await expect
    .element(screen.getByRole("link", { name: "Next Button" }))
    .toBeVisible();
  expect(screen.getByRole("link").elements()).toHaveLength(1);
});

test("a pager on the last page holds only the link to the previous page", async () => {
  const screen = await render(<Pager previous={gettingStarted} />);

  await expect
    .element(screen.getByRole("link", { name: "Previous Getting started" }))
    .toBeVisible();
  expect(screen.getByRole("link").elements()).toHaveLength(1);
});

test("a pager with no previous and no next page shows nothing", async () => {
  const screen = await render(<Pager />);

  expect(screen.getByRole("navigation").elements()).toHaveLength(0);
  expect(screen.getByRole("link").elements()).toHaveLength(0);
});

function RouterLink(properties: ComponentProps<"a">) {
  return <a data-router-link="" {...properties} />;
}

test("a pager link given the host's own link renders as that link and keeps its name, its direction and its look", async () => {
  const screen = await render(
    <Pager
      previous={{ ...gettingStarted, render: <RouterLink /> }}
      next={button}
    />,
  );
  const previous = screen.getByRole("link", {
    name: "Previous Getting started",
  });
  const next = screen.getByRole("link", { name: "Next Button" });

  await expect.element(previous).toHaveAttribute("data-router-link");
  await expect.element(previous).toHaveAttribute("href", "#getting-started");
  await expect.element(previous).toHaveAttribute("rel", "prev");
  expect(screen.getByRole("link").elements()).toHaveLength(2);

  const hostLink = getComputedStyle(previous.element());
  const ownLink = getComputedStyle(next.element());

  expect(hostLink.borderTopWidth).toBe("2px");
  expect(hostLink.minHeight).toBe(ownLink.minHeight);
  expect(hostLink.backgroundColor).toBe(ownLink.backgroundColor);
});

test("a pager's direction words can be translated", async () => {
  const screen = await render(
    <Pager
      previous={gettingStarted}
      next={button}
      previousName="Anterior"
      nextName="Siguiente"
    />,
  );

  await expect
    .element(screen.getByRole("link", { name: "Anterior Getting started" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("link", { name: "Siguiente Button" }))
    .toBeVisible();
});

test(
  "Tab reaches the previous link and then the next link, and Enter follows the focused link",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const screen = await render(
      <Pager previous={gettingStarted} next={button} />,
    );

    await userEvent.tab();
    await expect
      .element(screen.getByRole("link", { name: "Previous Getting started" }))
      .toHaveFocus();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("link", { name: "Next Button" }))
      .toHaveFocus();
    await userEvent.keyboard("{Enter}");

    expect(window.location.hash).toBe("#button");
  },
);

function leftEdgeOf(element: Element) {
  return element.getBoundingClientRect().left;
}

test("a pager wide enough for two columns keeps the next link in the end column when there is no previous page", async () => {
  const screen = await render(<Pager next={button} />);
  const landmark = screen.getByRole("navigation").element();
  const middle =
    leftEdgeOf(landmark) + landmark.getBoundingClientRect().width / 2;

  expect(
    leftEdgeOf(screen.getByRole("link", { name: "Next Button" }).element()),
  ).toBeGreaterThan(middle);
});

test("a pager too narrow for two columns stacks the next link under the previous link", async () => {
  await page.viewport(360, 640);

  const screen = await render(
    <Pager previous={gettingStarted} next={button} />,
  );
  const previous = screen
    .getByRole("link", { name: "Previous Getting started" })
    .element();
  const next = screen.getByRole("link", { name: "Next Button" }).element();

  expect(leftEdgeOf(next)).toBe(leftEdgeOf(previous));
  expect(next.getBoundingClientRect().top).toBeGreaterThan(
    previous.getBoundingClientRect().bottom,
  );
});

function arrowOf(link: Element) {
  const arrow = link.querySelector("svg");
  if (!arrow) {
    throw new Error("The pager link has no arrow.");
  }

  return arrow;
}

test("a pager link's arrow is not read by assistive technology and departs in its own direction when the link is hovered", async () => {
  const screen = await render(
    <Pager previous={gettingStarted} next={button} />,
  );
  const previous = screen.getByRole("link", {
    name: "Previous Getting started",
  });
  const next = screen.getByRole("link", { name: "Next Button" });
  const previousArrow = arrowOf(previous.element());
  const nextArrow = arrowOf(next.element());

  await document.fonts.ready;

  const previousAtRest = leftEdgeOf(previousArrow);
  const nextAtRest = leftEdgeOf(nextArrow);

  expect(previousArrow.getAttribute("aria-hidden")).toBe("true");
  expect(nextArrow.getAttribute("aria-hidden")).toBe("true");

  await userEvent.hover(previous);
  await expect.poll(() => leftEdgeOf(previousArrow) - previousAtRest).toBe(-3);
  await userEvent.hover(next);
  await expect.poll(() => leftEdgeOf(nextArrow) - nextAtRest).toBe(3);
});

test("a pager link's arrow stays still when motion is reduced", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Pager next={button} />);
  const next = screen.getByRole("link", { name: "Next Button" });
  const arrow = arrowOf(next.element());

  await document.fonts.ready;

  const atRest = leftEdgeOf(arrow);

  await userEvent.hover(next);
  await expect.poll(() => next.element().matches(":hover")).toBe(true);
  await new Promise((resolve) => setTimeout(resolve, 300));

  expect(leftEdgeOf(arrow)).toBe(atRest);
});

test("a pager passes an accessibility scan with both links and with the next link alone", async () => {
  const { default: axe } = await import("axe-core");
  const both = await render(
    <main className="bg-stone-ground p-6">
      <Pager previous={gettingStarted} next={button} />
    </main>,
  );
  const withBoth = await axe.run(both.container);

  await both.unmount();

  const first = await render(
    <main className="bg-stone-ground p-6">
      <Pager next={button} />
    </main>,
  );
  const withNextOnly = await axe.run(first.container);

  expect([...withBoth.violations, ...withNextOnly.violations]).toEqual([]);

  await expect(scanRecord(withBoth, withNextOnly)).toMatchFileSnapshot(
    "../../../../accessibility/pager.json",
  );
});
