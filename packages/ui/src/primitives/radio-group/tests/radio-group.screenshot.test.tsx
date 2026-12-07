import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Radio, RadioGroup } from "../index";

type GroupState = {
  name: string;
  chosen?: string;
  error?: string;
  disabled?: boolean;
  focus?: boolean;
  hover?: string;
  long?: boolean;
};

const states: GroupState[] = [
  { name: "nothing chosen" },
  { name: "one chosen", chosen: "express" },
  { name: "focused", focus: true },
  { name: "chosen and focused", chosen: "express", focus: true },
  { name: "hovered", hover: "Standard" },
  { name: "chosen and hovered", chosen: "express", hover: "Express" },
  { name: "invalid", error: "Choose a delivery speed" },
  {
    name: "invalid and chosen",
    error: "Express is not available to this postcode",
    chosen: "express",
  },
  { name: "disabled", disabled: true, chosen: "express" },
  { name: "given long text", long: true, chosen: "standard" },
];

for (const state of states) {
  test(`a radio group looks as designed when ${state.name}`, async () => {
    const screen = await render(
      <div
        className={`w-80 bg-stone-ground p-4 ${state.hover ? "" : "pointer-events-none"}`}
        data-testid="stage"
      >
        <RadioGroup
          legend="Delivery speed"
          help="Prices include VAT"
          error={state.error}
          disabled={state.disabled}
          defaultValue={state.chosen}
        >
          <Radio
            value="standard"
            label={
              state.long
                ? "Standard delivery to the door, or to a neighbour if nobody answers"
                : "Standard"
            }
            help={
              state.long
                ? "3 to 5 working days, between 9 in the morning and 6 in the evening"
                : "3 to 5 working days"
            }
          />
          <Radio value="express" label="Express" help="Next working day" />
          <Radio value="collect" label="Collect from the shop" disabled />
        </RadioGroup>
      </div>,
    );
    if (state.focus) {
      await userEvent.tab();
    }

    if (state.hover) {
      const radio = screen.getByRole("radio", { name: state.hover });

      await userEvent.hover(radio);
      await expect.poll(() => radio.element().getAnimations().length).toBe(0);
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`radio-group-${state.name.replaceAll(" ", "-")}`);
  });
}
