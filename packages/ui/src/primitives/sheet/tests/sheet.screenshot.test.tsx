import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Button } from "../../button";
import { Sheet } from "../index";

afterEach(() => {
  document.documentElement.dir = "";
});

const states = [
  {
    name: "open on a phone",
    width: 390,
    height: 640,
    side: "start",
    title: "Menu",
  },
  {
    name: "open on a phone with a long title",
    width: 390,
    height: 640,
    side: "start",
    title: "Delivery options for this order and the next one",
  },
  {
    name: "open from the start on a wide screen",
    width: 900,
    height: 560,
    side: "start",
    title: "Menu",
  },
  {
    name: "open from the end on a wide screen",
    width: 900,
    height: 560,
    side: "end",
    title: "Filters",
  },
  {
    name: "open from the start on a wide right-to-left screen",
    width: 900,
    height: 560,
    side: "start",
    title: "Menu",
  },
  {
    name: "its close button pressed on a wide screen",
    width: 900,
    height: 560,
    side: "start",
    title: "Menu",
  },
  {
    name: "its close button hovered on a wide screen",
    width: 900,
    height: 560,
    side: "start",
    title: "Menu",
  },
] as const;

for (const state of states) {
  test(`a sheet looks as designed when ${state.name}`, async () => {
    await page.viewport(state.width, state.height);

    if (state.name.includes("right-to-left")) {
      document.documentElement.dir = "rtl";
    }

    const screen = await render(
      <div className="p-4">
        <Sheet
          trigger={<Button>Menu</Button>}
          title={state.title}
          side={state.side}
          defaultOpen
        >
          <ul className="grid">
            {["Orders", "Addresses", "Payment methods", "Sign out"].map(
              (item) => (
                <li
                  key={item}
                  className="flex min-h-12 items-center border-b-2 border-disabled-fill font-bold"
                >
                  {item}
                </li>
              ),
            )}
          </ul>
        </Sheet>
      </div>,
    );

    await expect
      .element(screen.getByRole("dialog"))
      .not.toHaveAttribute("data-starting-style");

    if (state.name.includes("hovered")) {
      await userEvent.hover(screen.getByRole("button", { name: "Close" }));
    }

    if (state.name.includes("pressed")) {
      await expect
        .element(screen.getByRole("button", { name: "Close" }))
        .toHaveFocus();
      await userEvent.keyboard("[Space>]");
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `sheet-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
