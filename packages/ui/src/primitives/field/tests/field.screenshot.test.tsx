import { useState } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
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

function CorrectableField() {
  const [postcode, setPostcode] = useState("28O04");
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      className="pointer-events-none w-80 bg-stone-ground p-4"
      data-testid="stage"
      onSubmit={(event) => {
        event.preventDefault();
        setError(
          postcode.length === 5 && !postcode.includes("O")
            ? undefined
            : "Use the five digits of the postcode",
        );
      }}
    >
      <Field label="Postcode" help="Sets the delivery cost" error={error}>
        <TextInput
          value={postcode}
          onChange={(event) => {
            setPostcode(event.target.value);
          }}
        />
      </Field>
      <button type="submit" hidden>
        Check
      </button>
    </form>
  );
}

test("a field looks as designed once a submit finds its error corrected", async () => {
  const screen = await render(<CorrectableField />);
  const stage = screen.getByTestId("stage").element();
  const form = stage instanceof HTMLFormElement ? stage : undefined;

  form?.requestSubmit();
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Postcode" }),
    "28004",
  );
  form?.requestSubmit();
  await expect
    .poll(() => stage.querySelector("[data-done-mark]"))
    .not.toBeNull();

  const input = screen.getByRole("textbox", { name: "Postcode" }).element();
  if (input instanceof HTMLElement) {
    input.blur();
  }

  await expect
    .element(screen.getByTestId("stage"))
    .toMatchScreenshot("field-corrected");
});
