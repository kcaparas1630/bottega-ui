import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Field, TextInput } from "../index";

type FieldState = {
  name: string;
  label?: string;
  help?: string;
  error?: string;
  disabled?: boolean;
  value?: string;
  focus?: boolean;
};

const states: FieldState[] = [
  { name: "at rest" },
  { name: "focused", focus: true },
  {
    name: "invalid",
    error: "Use the five digits of the postcode",
    value: "28O04",
  },
  {
    name: "invalid and focused",
    error: "Use the five digits of the postcode",
    value: "28O04",
    focus: true,
  },
  {
    name: "disabled",
    disabled: true,
    help: "Locked while the order is placed",
  },
  {
    name: "given long text",
    label: "Postcode of the address the parcel is delivered to",
    help: "Sets the delivery cost, and decides which courier collects the parcel from the warehouse",
    value: "28004 Madrid, Comunidad de Madrid, Spain",
  },
  {
    name: "given a long error",
    error:
      "Use the five digits of the postcode, without the town or the province after them",
    value: "28004 Madrid",
  },
];

for (const state of states) {
  test(`a field looks as designed when ${state.name}`, async () => {
    const screen = await render(
      <div
        className="pointer-events-none w-80 bg-stone-ground p-4"
        data-testid="stage"
      >
        <Field
          label={state.label ?? "Postcode"}
          help={state.help ?? "Sets the delivery cost"}
          error={state.error}
          disabled={state.disabled}
        >
          <TextInput defaultValue={state.value ?? "28004"} />
        </Field>
      </div>,
    );
    if (state.focus) {
      await userEvent.tab();
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`field-${state.name.replaceAll(" ", "-")}`);
  });
}

test("a field looks as designed once its error is fixed", async () => {
  const stage = (error?: string) => (
    <div
      className="pointer-events-none w-80 bg-stone-ground p-4"
      data-testid="stage"
    >
      <Field label="Postcode" help="Sets the delivery cost" error={error}>
        <TextInput defaultValue="28004" />
      </Field>
    </div>
  );
  const screen = await render(stage("Use the five digits of the postcode"));

  await screen.rerender(stage());

  await expect
    .element(screen.getByTestId("stage"))
    .toMatchScreenshot("field-fixed");
});
