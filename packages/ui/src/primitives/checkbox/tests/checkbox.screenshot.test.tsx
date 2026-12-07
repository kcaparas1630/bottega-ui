import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Checkbox, CheckboxGroup } from "../index";

type CheckboxState = {
  name: string;
  checked?: boolean;
  mixed?: boolean;
  disabled?: boolean;
  help?: string;
  error?: string;
  label?: string;
  focus?: boolean;
  hover?: boolean;
};

const states: CheckboxState[] = [
  { name: "unchecked" },
  { name: "checked", checked: true },
  { name: "mixed", mixed: true },
  { name: "mixed and hovered", mixed: true, hover: true },
  { name: "mixed and disabled", mixed: true, disabled: true },
  { name: "focused", focus: true },
  { name: "checked and focused", checked: true, focus: true },
  { name: "hovered", hover: true },
  { name: "checked and hovered", checked: true, hover: true },
  { name: "with help", help: "Brown paper and string, no plastic" },
  {
    name: "invalid",
    label: "I accept the delivery terms",
    error: "Accept the terms to place the order",
  },
  { name: "disabled", disabled: true },
  { name: "checked and disabled", checked: true, disabled: true },
  {
    name: "given a long label",
    label:
      "Leave the parcel with a neighbour if nobody answers, and put a card through the door saying which one",
    help: "We only leave parcels with neighbours on the same street",
  },
];

for (const state of states) {
  test(`a checkbox looks as designed when ${state.name}`, async () => {
    const screen = await render(
      <div
        className={`w-80 bg-stone-ground p-4 ${state.hover ? "" : "pointer-events-none"}`}
        data-testid="stage"
      >
        <Checkbox
          label={state.label ?? "Gift wrap"}
          defaultChecked={state.checked}
          mixed={state.mixed}
          disabled={state.disabled}
          help={state.help}
          error={state.error}
        />
      </div>,
    );
    if (state.focus) {
      await userEvent.tab();
    }

    if (state.hover) {
      await userEvent.hover(screen.getByRole("checkbox"));
      await expect
        .poll(
          () => screen.getByRole("checkbox").element().getAnimations().length,
        )
        .toBe(0);
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`checkbox-${state.name.replaceAll(" ", "-")}`);
  });
}

for (const groupState of ["some chosen", "with an error", "disabled"]) {
  test(`a checkbox group looks as designed ${groupState}`, async () => {
    const screen = await render(
      <div
        className="pointer-events-none w-80 bg-stone-ground p-4"
        data-testid="stage"
      >
        <CheckboxGroup
          legend="Delivery days"
          help="We deliver between 9 and 6"
          error={
            groupState === "with an error"
              ? "Choose at least one day"
              : undefined
          }
          disabled={groupState === "disabled"}
          allValues={["monday", "tuesday", "wednesday"]}
          defaultValue={
            groupState === "with an error" ? [] : ["monday", "wednesday"]
          }
        >
          <Checkbox selectsAll label="Every weekday" />
          <Checkbox value="monday" label="Monday" />
          <Checkbox value="tuesday" label="Tuesday" />
          <Checkbox value="wednesday" label="Wednesday" />
        </CheckboxGroup>
      </div>,
    );

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`checkbox-group-${groupState.replaceAll(" ", "-")}`);
  });
}
