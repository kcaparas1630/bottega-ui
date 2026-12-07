import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Combobox, Field } from "../index";

const countries = [
  { value: "es", label: "Spain" },
  { value: "pl", label: "Poland" },
  { value: "pt", label: "Portugal" },
  { value: "sg", label: "Singapore" },
  { value: "ie", label: "Ireland" },
];

type ComboboxState = {
  name: string;
  chosen?: string;
  typed?: string;
  error?: string;
  disabled?: boolean;
  width?: number;
};

const states: ComboboxState[] = [
  { name: "showing its placeholder" },
  { name: "filtering as you type", typed: "po" },
  { name: "finding no match", typed: "pox" },
  { name: "holding a choice", chosen: "pt" },
  { name: "invalid", error: "Choose a country to ship to." },
  { name: "disabled", disabled: true, chosen: "pt" },
  { name: "filtering on a phone", typed: "po", width: 360 },
];

for (const state of states) {
  test(`a combobox looks as designed when ${state.name}`, async () => {
    await page.viewport(state.width ?? 1280, 520);
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });

    const screen = await render(
      <div className="h-96 w-full max-w-90 bg-stone-ground p-4">
        <Field
          label="Country"
          help="Where we ship your order."
          error={state.error}
          disabled={state.disabled}
        >
          <Combobox
            placeholder="Search countries"
            options={countries}
            defaultValue={state.chosen}
            noMatches="No country matches"
          />
        </Field>
      </div>,
    );

    if (state.typed !== undefined) {
      await userEvent.click(screen.getByRole("combobox"));
      await userEvent.keyboard(state.typed);

      const list = screen.getByRole("listbox");

      await expect.element(list).toBeInTheDocument();
      await expect
        .poll(
          () =>
            document
              .getAnimations()
              .filter((animation) => animation.playState === "running").length,
        )
        .toBe(0);
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `combobox-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
