import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Switch } from "../index";

type SwitchState = {
  name: string;
  on?: boolean;
  disabled?: boolean;
  focus?: boolean;
  hover?: boolean;
  help?: string;
  label?: string;
};

const states: SwitchState[] = [
  { name: "off" },
  { name: "on", on: true },
  { name: "off and focused", focus: true },
  { name: "on and focused", on: true, focus: true },
  { name: "hovered", hover: true },
  { name: "with help", help: "We send one text a day, between 8 and 8" },
  { name: "disabled", disabled: true },
  { name: "on and disabled", on: true, disabled: true },
  {
    name: "given a long label",
    on: true,
    label: "Send a text when the courier is one stop away from the door",
  },
];

for (const state of states) {
  test(`a switch looks as designed when ${state.name}`, async () => {
    const screen = await render(
      <div
        className={`w-80 bg-stone-ground p-4 ${state.hover ? "" : "pointer-events-none"}`}
        data-testid="stage"
      >
        <Switch
          label={state.label ?? "Delivery updates by text"}
          help={state.help}
          defaultChecked={state.on}
          disabled={state.disabled}
        />
      </div>,
    );
    if (state.focus) {
      await userEvent.tab();
    }

    if (state.hover) {
      await userEvent.hover(screen.getByRole("switch"));
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`switch-${state.name.replaceAll(" ", "-")}`);
  });
}
