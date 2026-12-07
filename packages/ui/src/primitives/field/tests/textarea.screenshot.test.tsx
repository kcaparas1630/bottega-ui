import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Field, Textarea } from "../index";

type TextareaState = {
  name: string;
  label?: string;
  help?: string;
  error?: string;
  disabled?: boolean;
  value?: string;
  focus?: boolean;
  characterLimit?: number;
  placeholder?: string;
};

const note = "Ring twice and leave the parcel with the porter.";

const states: TextareaState[] = [
  { name: "at rest", value: "" },
  { name: "holding a short note" },
  { name: "focused", focus: true },
  {
    name: "grown to its most rows",
    value: Array.from(
      { length: 12 },
      (_, index) => `Line ${String(index + 1)}`,
    ).join("\n"),
  },
  { name: "invalid", error: "Keep it under 500 characters" },
  {
    name: "invalid and focused",
    error: "Keep it under 500 characters",
    focus: true,
  },
  {
    name: "disabled",
    disabled: true,
    help: "Locked while the order is placed",
  },
  { name: "counting", characterLimit: 120 },
  { name: "past its limit", characterLimit: 30 },
  {
    name: "past its limit and invalid",
    characterLimit: 30,
    error: "Keep the note to 30 characters",
  },
  {
    name: "disabled with a count",
    characterLimit: 120,
    disabled: true,
    help: "Locked while the order is placed",
  },
  {
    name: "showing a placeholder",
    value: "",
    placeholder: "For example, leave it with the porter",
  },
  {
    name: "given long text",
    label: "Anything the courier should know about reaching the door",
    help: "Gate codes, the floor, which bell to ring, and where to leave the parcel if nobody answers",
    value:
      "The entrance is round the back, through the green gate. The code is 4512. Third floor, the door on the left.",
  },
];

for (const state of states) {
  test(`a textarea looks as designed when ${state.name}`, async () => {
    const screen = await render(
      <div
        className="pointer-events-none w-80 bg-stone-ground p-4"
        data-testid="stage"
      >
        <Field
          label={state.label ?? "Delivery note"}
          help={state.help ?? "Where to leave the parcel"}
          error={state.error}
          disabled={state.disabled}
        >
          <Textarea
            defaultValue={state.value ?? note}
            characterLimit={state.characterLimit}
            placeholder={state.placeholder}
          />
        </Field>
      </div>,
    );
    if (state.focus) {
      await userEvent.tab();
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`textarea-${state.name.replaceAll(" ", "-")}`);
  });
}
