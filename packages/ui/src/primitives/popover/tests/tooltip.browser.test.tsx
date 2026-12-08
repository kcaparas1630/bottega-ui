import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Tooltip } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(1280, 800);
  document.documentElement.dir = "";
});

function DeliveryDate({ style }: { style?: React.CSSProperties }) {
  return (
    <main style={style}>
      <span>Delivery date</span>
      <Tooltip title="Delivery date">
        Orders before 14:00 leave the same day.
      </Tooltip>
    </main>
  );
}

async function openTooltip() {
  const screen = await render(<DeliveryDate style={{ padding: 40 }} />);
  const trigger = screen.getByRole("button", { name: "About Delivery date" });

  await trigger.click();

  const tooltip = screen.getByRole("dialog", { name: "Delivery date" });

  await expect.element(tooltip).toBeVisible();

  return { screen, trigger, tooltip };
}

test(
  "a tooltip opens from its question mark, named by its title and described by its text, with focus inside",
  { meta: { criteria: ["2.1.1", "2.4.3", "4.1.2"] } },
  async () => {
    const screen = await render(<DeliveryDate />);
    const trigger = screen.getByRole("button", { name: "About Delivery date" });

    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    const tooltip = screen.getByRole("dialog", { name: "Delivery date" });

    await expect.element(tooltip).toBeVisible();
    await expect
      .element(tooltip)
      .toHaveAccessibleDescription("Orders before 14:00 leave the same day.");
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
    await expect
      .element(tooltip.getByRole("button", { name: "Close" }))
      .toHaveFocus();
  },
);

test(
  "Escape closes a tooltip and returns focus to its question mark",
  { meta: { criteria: ["2.1.1", "2.1.2", "2.4.3"] } },
  async () => {
    const { trigger, tooltip } = await openTooltip();

    await userEvent.keyboard("{Escape}");

    await expect.element(tooltip).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  },
);

test("a host that sets only the words on the ink edge changes an open tooltip's question mark and nothing else", async () => {
  const { trigger, tooltip } = await openTooltip();
  const edge = getComputedStyle(trigger.element()).borderTopColor;
  const wordsAtRest = getComputedStyle(tooltip.element()).color;

  await expect
    .poll(() => getComputedStyle(trigger.element()).backgroundColor)
    .toBe(edge);

  setTokenOnRoot("--color-on-ink-edge", "rgb(0, 0, 255)");

  await expect
    .poll(() => getComputedStyle(trigger.element()).color)
    .toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(trigger.element()).backgroundColor).toBe(edge);
  expect(getComputedStyle(tooltip.element()).color).toBe(wordsAtRest);
});

test("the close button closes a tooltip and returns focus to its question mark", async () => {
  const { screen, trigger, tooltip } = await openTooltip();

  await screen.getByRole("button", { name: "Close" }).click();

  await expect.element(tooltip).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test("pressing the question mark again closes a tooltip", async () => {
  const { trigger, tooltip } = await openTooltip();

  await trigger.click();

  await expect.element(tooltip).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test("a click outside closes a tooltip", async () => {
  const { tooltip } = await openTooltip();

  await userEvent.click(document.body, { position: { x: 1200, y: 700 } });

  await expect.element(tooltip).not.toBeInTheDocument();
});

function centre(element: Element) {
  const box = element.getBoundingClientRect();

  return { x: box.left + box.width / 2, y: box.top + box.height / 2, box };
}

async function placement(style: React.CSSProperties) {
  const screen = await render(
    <DeliveryDate style={{ position: "absolute", ...style }} />,
  );
  const trigger = screen.getByRole("button", { name: "About Delivery date" });

  await trigger.click();

  const tooltip = screen.getByRole("dialog", { name: "Delivery date" });

  await expect.element(tooltip).toBeVisible();
  await expect.element(tooltip).not.toHaveAttribute("data-starting-style");

  const arrow = tooltip.element().querySelector("[data-popover-arrow]");

  if (arrow === null) {
    throw new Error("The tooltip has no arrow.");
  }

  return {
    trigger: centre(trigger.element()),
    panel: tooltip.element().getBoundingClientRect(),
    arrow: centre(arrow),
  };
}

test("a tooltip opens below its question mark, its start edge at the trigger, the arrow on the trigger's centre", async () => {
  const { trigger, panel, arrow } = await placement({ left: 40, top: 40 });

  expect(panel.top).toBeGreaterThan(trigger.box.bottom);
  expect(Math.abs(arrow.x - trigger.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(arrow.x - panel.left - 22)).toBeLessThanOrEqual(2);
});

test("a tooltip with no room at its start lines up its end edge with the trigger", async () => {
  const { trigger, panel, arrow } = await placement({ right: 40, top: 40 });

  expect(Math.abs(arrow.x - trigger.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(panel.right - arrow.x - 22)).toBeLessThanOrEqual(2);
});

test("a tooltip with no room below opens above its question mark", async () => {
  const { trigger, panel, arrow } = await placement({ left: 40, bottom: 20 });

  expect(panel.bottom).toBeLessThan(trigger.box.top);
  expect(Math.abs(arrow.x - trigger.x)).toBeLessThanOrEqual(1);
});

test("on a screen too narrow for either edge, a tooltip fills the width less 16px each side", async () => {
  await page.viewport(360, 640);

  const { trigger, panel, arrow } = await placement({ left: 150, top: 40 });

  expect(Math.round(panel.left)).toBe(16);
  expect(Math.round(panel.right)).toBe(344);
  expect(Math.abs(arrow.x - trigger.x)).toBeLessThanOrEqual(1);
});

test("on a phone with room from a corner, a tooltip keeps its own width", async () => {
  await page.viewport(390, 640);

  const { panel, arrow } = await placement({ right: 40, top: 40 });

  expect(Math.round(panel.width)).toBe(300);
  expect(Math.abs(panel.right - arrow.x - 22)).toBeLessThanOrEqual(2);
});

test("on a right-to-left page a tooltip's start edge is its right edge", async () => {
  document.documentElement.dir = "rtl";

  const { trigger, panel, arrow } = await placement({ right: 40, top: 40 });

  expect(Math.abs(arrow.x - trigger.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(panel.right - arrow.x - 22)).toBeLessThanOrEqual(2);
});

test("a question mark in running text keeps a 24px target so it does not cover the lines around it", async () => {
  const screen = await render(
    <p>
      Ships with tracked post
      <Tooltip title="Tracked post" inline>
        You get a tracking link by email.
      </Tooltip>{" "}
      to the address below.
    </p>,
  );
  const box = screen
    .getByRole("button", { name: "About Tracked post" })
    .element()
    .getBoundingClientRect();

  expect(box.width).toBe(24);
  expect(box.height).toBe(24);
});

test(
  "a question mark outside running text opens from a tap up to 20px beside it",
  { meta: { criteria: ["2.5.8"] } },
  async () => {
    const screen = await render(<DeliveryDate style={{ padding: 40 }} />);
    const box = screen
      .getByRole("button", { name: "About Delivery date" })
      .element()
      .getBoundingClientRect();

    await userEvent.click(document.body, {
      position: {
        x: box.left + box.width / 2 + 20,
        y: box.top + box.height / 2,
      },
    });

    await expect
      .element(screen.getByRole("dialog", { name: "Delivery date" }))
      .toBeVisible();
  },
);

test("an open tooltip passes an accessibility scan", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");

  await openTooltip();

  const results = await axe.run(document.body);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/tooltip.json",
  );
});
