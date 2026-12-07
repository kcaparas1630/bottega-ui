import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Tooltip } from "../index";

afterEach(() => {
  document.documentElement.dir = "";
});

const triggerStates = ["at rest", "hovered", "focused", "open"] as const;

for (const state of triggerStates) {
  test(`a tooltip's question mark looks as designed ${state}`, async () => {
    await page.viewport(200, 80);
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });

    const screen = await render(
      <p className="p-6 font-house">
        Fee
        <Tooltip title="Fee">Free above €50.</Tooltip>
      </p>,
    );
    const trigger = screen.getByRole("button", { name: "About Fee" });

    if (state === "hovered") {
      await userEvent.hover(trigger);
    }

    if (state === "focused") {
      await userEvent.tab();
      await expect.element(trigger).toHaveFocus();
    }

    if (state === "open") {
      await trigger.click();
      await expect.element(trigger).toHaveAttribute("data-popup-open");
    }

    await expect(page.elementLocator(screen.container)).toMatchScreenshot(
      `tooltip-trigger-${state.replaceAll(" ", "-")}`,
    );
  });
}

const placements = [
  {
    name: "below from its start corner",
    width: 640,
    height: 360,
    place: "left-10 top-10",
  },
  {
    name: "below from its end corner",
    width: 640,
    height: 360,
    place: "right-10 top-10",
  },
  { name: "flipped above", width: 640, height: 360, place: "left-10 bottom-6" },
  {
    name: "full width on a phone",
    width: 360,
    height: 360,
    place: "left-36 top-10",
  },
  {
    name: "from its start corner on a right-to-left page",
    width: 640,
    height: 360,
    place: "right-10 top-10",
  },
] as const;

for (const state of placements) {
  test(`an open tooltip looks as designed ${state.name}`, async () => {
    await page.viewport(state.width, state.height);
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });

    if (state.name.includes("right-to-left")) {
      document.documentElement.dir = "rtl";
    }

    const screen = await render(
      <p className={`absolute font-house font-bold ${state.place}`}>
        Delivery date
        <Tooltip title="Delivery date">
          Orders before 14:00 leave the same day. Weekend orders leave on
          Monday.
        </Tooltip>
      </p>,
    );

    await screen.getByRole("button", { name: "About Delivery date" }).click();

    const tooltip = screen.getByRole("dialog");

    await expect.element(tooltip).not.toHaveAttribute("data-starting-style");

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `tooltip-open-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
