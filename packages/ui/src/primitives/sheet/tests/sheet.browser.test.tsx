import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button } from "../../button";
import { Sheet } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(414, 896);
});

function Menu({ side }: { side?: "start" | "end" }) {
  return (
    <Sheet trigger={<Button>Menu</Button>} title="Menu" side={side}>
      <ul>
        <li>
          <a href="/orders">Orders</a>
        </li>
        <li>
          <a href="/addresses">Addresses</a>
        </li>
      </ul>
    </Sheet>
  );
}

test(
  "a sheet opens from its trigger as a dialog named by its title, with focus on its close button",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<Menu />);

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    const sheet = screen.getByRole("dialog", { name: "Menu" });

    await expect.element(sheet).toBeVisible();
    await expect
      .element(sheet.getByRole("button", { name: "Close" }))
      .toHaveFocus();
  },
);

test(
  "Escape closes a sheet and returns focus to its trigger",
  { meta: { criteria: ["2.1.1", "2.1.2", "2.4.3"] } },
  async () => {
    const screen = await render(<Menu />);

    await screen.getByRole("button", { name: "Menu" }).click();
    await expect.element(screen.getByRole("dialog")).toBeVisible();
    await userEvent.keyboard("{Escape}");

    await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("button", { name: "Menu" }))
      .toHaveFocus();
  },
);

test("the close button closes a sheet and returns focus to its trigger", async () => {
  const screen = await render(<Menu />);

  await screen.getByRole("button", { name: "Menu" }).click();
  await screen.getByRole("button", { name: "Close" }).click();

  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Menu" }))
    .toHaveFocus();
});

test(
  "Tab keeps focus inside an open sheet",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(<Menu />);

    await screen.getByRole("button", { name: "Menu" }).click();

    const sheet = screen.getByRole("dialog").element();

    for (let press = 0; press < 5; press += 1) {
      await userEvent.tab();
      expect(sheet.contains(document.activeElement)).toBe(true);
    }
  },
);

test("pressing outside a sheet closes it and returns focus to its trigger", async () => {
  const screen = await render(<Menu />);

  await screen.getByRole("button", { name: "Menu" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });

  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Menu" }))
    .toHaveFocus();
});

test("on a phone a sheet rises from the bottom edge", async () => {
  await page.viewport(390, 844);

  const screen = await render(<Menu />);

  await screen.getByRole("button", { name: "Menu" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();

  const sheet = screen.getByRole("dialog").element();

  await expect
    .poll(() => Math.round(sheet.getBoundingClientRect().bottom))
    .toBe(window.innerHeight);
  expect(Math.round(sheet.getBoundingClientRect().width)).toBe(
    window.innerWidth,
  );
});

for (const side of ["start", "end"] as const) {
  test(`on a wider screen a sheet opens against the ${side} edge, full height`, async () => {
    await page.viewport(1024, 768);
    await commands.emulateMotionPreference("reduce");

    const screen = await render(<Menu side={side} />);

    await screen.getByRole("button", { name: "Menu" }).click();
    await expect.element(screen.getByRole("dialog")).toBeVisible();

    const box = screen.getByRole("dialog").element().getBoundingClientRect();

    expect(Math.round(box.height)).toBe(window.innerHeight);
    expect(
      Math.round(side === "start" ? box.left : window.innerWidth - box.right),
    ).toBe(0);
  });
}

test("with reduced motion a sheet and the dim behind it appear without moving", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Menu />);

  await screen.getByRole("button", { name: "Menu" }).click();

  const dim = document.querySelector("[data-sheet-dim]");

  expect(
    getComputedStyle(screen.getByRole("dialog").element()).transitionProperty,
  ).toBe("none");
  expect(dim && getComputedStyle(dim).transitionProperty).toBe("none");
});

test("a host that sets only the dim changes the layer behind an open sheet", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Menu />);

  await screen.getByRole("button", { name: "Menu" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  setTokenOnRoot("--color-dim", "rgb(0, 0, 0)");

  const dim = document.querySelector("[data-sheet-dim]");

  expect(dim && getComputedStyle(dim).backgroundColor).toMatch(
    /^oklab\(0 0 0 \/ /,
  );
});

test("an open sheet passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(<Menu />);

  await screen.getByRole("button", { name: "Menu" }).click();
  await expect
    .element(screen.getByRole("dialog"))
    .not.toHaveAttribute("data-starting-style");
  await expect
    .poll(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    )
    .toBe(0);

  const results = await axe.run(document.body);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/sheet.json",
  );
});

for (const [width, side, direction] of [
  [390, "start", "down"],
  [390, "end", "down"],
  [1024, "start", "left"],
  [1024, "end", "right"],
] as const) {
  test(`at ${String(width)}px wide a ${side} sheet is dismissed by swiping ${direction}`, async () => {
    await page.viewport(width, 800);
    await commands.emulateMotionPreference("reduce");

    const screen = await render(<Menu side={side} />);

    await screen.getByRole("button", { name: "Menu" }).click();

    await expect
      .element(screen.getByRole("dialog"))
      .toHaveAttribute("data-swipe-direction", direction);
  });
}

test("in a right-to-left page a start sheet opens against the right edge and swipes away to the right", async () => {
  await page.viewport(1024, 768);
  await commands.emulateMotionPreference("reduce");
  document.documentElement.dir = "rtl";

  try {
    const screen = await render(<Menu side="start" />);

    await screen.getByRole("button", { name: "Menu" }).click();

    const sheet = screen.getByRole("dialog");

    await expect
      .element(sheet)
      .toHaveAttribute("data-swipe-direction", "right");
    expect(
      Math.round(
        window.innerWidth - sheet.element().getBoundingClientRect().right,
      ),
    ).toBe(0);
  } finally {
    document.documentElement.dir = "";
  }
});
