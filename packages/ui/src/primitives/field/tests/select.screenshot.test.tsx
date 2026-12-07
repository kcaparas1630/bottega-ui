import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Field, Select } from "../index";

const cities = [
  { value: "madrid", label: "Madrid" },
  { value: "sevilla", label: "Sevilla" },
  { value: "valencia", label: "Valencia" },
  { value: "bilbao", label: "Bilbao", disabled: true },
  {
    value: "santiago",
    label: "Santiago de Compostela, A Coruña, Galicia",
  },
];

type SelectState = {
  name: string;
  chosen?: string;
  error?: string;
  disabled?: boolean;
  focus?: boolean;
  hover?: boolean;
};

const states: SelectState[] = [
  { name: "showing its placeholder" },
  { name: "holding a choice", chosen: "sevilla" },
  { name: "focused", focus: true },
  { name: "hovered", hover: true },
  { name: "invalid", error: "Choose the city to deliver to" },
  { name: "disabled", disabled: true, chosen: "madrid" },
  { name: "holding a long choice", chosen: "santiago" },
];

for (const state of states) {
  test(`a select looks as designed when ${state.name}`, async () => {
    const screen = await render(
      <div
        className={`w-80 bg-stone-ground p-4 ${state.hover ? "" : "pointer-events-none"}`}
        data-testid="stage"
      >
        <Field
          label="City"
          help="We deliver to these cities"
          error={state.error}
          disabled={state.disabled}
        >
          <Select
            placeholder="Choose a city"
            options={cities}
            defaultValue={state.chosen}
          />
        </Field>
      </div>,
    );
    if (state.focus) {
      await userEvent.tab();
    }

    if (state.hover) {
      await userEvent.hover(screen.getByRole("combobox"));
      await expect
        .poll(
          () => screen.getByRole("combobox").element().getAnimations().length,
        )
        .toBe(0);
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`select-${state.name.replaceAll(" ", "-")}`);
  });
}

test("an open select's list looks as designed, with one option highlighted and the chosen one marked", async () => {
  const screen = await render(
    <div className="w-80 bg-stone-ground p-4">
      <Field label="City">
        <Select options={cities} defaultValue="sevilla" />
      </Field>
    </div>,
  );

  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard("{ArrowDown}");

  const list = screen.getByRole("listbox");

  await expect.element(list).toBeVisible();
  await expect.poll(() => list.element().getAnimations().length).toBe(0);

  await expect.element(list).toMatchScreenshot("select-open-list");
});
