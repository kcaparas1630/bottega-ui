import type { ComponentProps } from "react";
import { afterEach, expect, test } from "vitest";
import { cdp, commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Pager } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(1280, 800);
  window.history.replaceState(null, "", window.location.pathname);
});

const gettingStarted = { title: "Getting started", href: "#getting-started" };
const button = { title: "Button", href: "#button" };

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

test("a pager link keeps its direction and its page apart in its name when a host draws both on one line", async () => {
  const screen = await render(
    <Pager
      previous={gettingStarted}
      next={button}
      classNames={{
        previous: "inline",
        next: "inline",
        direction: "inline",
        title: "inline",
      }}
    />,
  );

  await expect
    .element(screen.getByRole("link", { name: "Previous Getting started" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("link", { name: "Next Button" }))
    .toBeVisible();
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

test("a pager link given the host's own link renders as that link, with the host's address and the pager's name and direction", async () => {
  const screen = await render(
    <Pager
      previous={{
        title: "Getting started",
        render: <RouterLink href="#getting-started" />,
      }}
      next={button}
    />,
  );
  const previous = screen.getByRole("link", {
    name: "Previous Getting started",
  });

  await expect.element(previous).toHaveAttribute("data-router-link");
  await expect.element(previous).toHaveAttribute("href", "#getting-started");
  await expect.element(previous).toHaveAttribute("rel", "prev");
  expect(screen.getByRole("link").elements()).toHaveLength(2);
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

test.for([
  { parent: "a flex row", className: "flex" },
  {
    parent: "a grid that sets its items at the start",
    className: "grid justify-items-start",
  },
])(
  "a pager placed in $parent takes the width on offer and sets its links in two columns",
  async ({ className }) => {
    const screen = await render(
      <div className={className}>
        <Pager previous={gettingStarted} next={button} />
      </div>,
    );
    const previous = screen
      .getByRole("link", { name: "Previous Getting started" })
      .element()
      .getBoundingClientRect();
    const next = screen
      .getByRole("link", { name: "Next Button" })
      .element()
      .getBoundingClientRect();

    expect(previous.width).toBeGreaterThan(300);
    expect(next.width).toBe(previous.width);
    expect(next.left).toBeGreaterThan(previous.right);
    expect(next.top).toBe(previous.top);
  },
);

function arrowOf(link: Element) {
  const arrow = link.querySelector("[data-pager-arrow]");
  if (!arrow) {
    throw new Error("The pager link has no arrow.");
  }

  return arrow;
}

function noAnimationRuns(element: Element) {
  return expect
    .poll(() => element.getAnimations({ subtree: true }).length)
    .toBe(0);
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

test("on a right-to-left page the previous link sits at the right and each arrow departs outward when its link is hovered", async () => {
  const screen = await render(
    <div dir="rtl">
      <Pager previous={gettingStarted} next={button} />
    </div>,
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

  expect(leftEdgeOf(previous.element())).toBeGreaterThan(
    leftEdgeOf(next.element()),
  );

  await userEvent.hover(previous);
  await expect.poll(() => leftEdgeOf(previousArrow) - previousAtRest).toBe(3);
  await userEvent.hover(next);
  await expect.poll(() => leftEdgeOf(nextArrow) - nextAtRest).toBe(-3);
});

function coloursOf(element: Element) {
  const { backgroundColor, color } = getComputedStyle(element);

  return { backgroundColor, color };
}

test("a pager link held down fills with ink and draws its words in white", async () => {
  const screen = await render(<Pager next={button} />);
  const next = screen.getByRole("link", { name: "Next Button" });
  const atRest = coloursOf(next.element());
  const frame = window.frameElement?.getBoundingClientRect();
  const link = next.element().getBoundingClientRect();
  const pointer = {
    x: (frame?.left ?? 0) + link.left + 8,
    y: (frame?.top ?? 0) + link.top + 8,
    button: "left",
    clickCount: 1,
  } as const;

  await cdp().send("Input.dispatchMouseEvent", {
    ...pointer,
    type: "mouseMoved",
  });
  await cdp().send("Input.dispatchMouseEvent", {
    ...pointer,
    type: "mousePressed",
  });
  await expect.poll(() => next.element().matches(":active")).toBe(true);
  await noAnimationRuns(next.element());

  const heldDown = coloursOf(next.element());

  await cdp().send("Input.dispatchMouseEvent", {
    ...pointer,
    x: 1,
    y: 1,
    type: "mouseReleased",
  });

  expect(heldDown.backgroundColor).toBe(atRest.color);
  expect(heldDown.color).toBe(atRest.backgroundColor);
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
  await noAnimationRuns(next.element());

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
