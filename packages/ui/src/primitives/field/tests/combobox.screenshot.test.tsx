import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Combobox, Field } from "../index";

const countries = [
  { value: "es", label: "Spain" },
  { value: "pl", label: "Poland" },
  { value: "pt", label: "Portugal" },
  { value: "sg", label: "Singapore" },
  { value: "ie", label: "Ireland" },
];

function showAll() {
  const button = document.querySelector('[aria-label="Show all"]');

  if (button === null) {
    throw new Error("The combobox has no Show all button.");
  }

  return button;
}

type ComboboxState = {
  name: string;
  chosen?: string;
  typed?: string;
  error?: string;
  disabled?: boolean;
  width?: number;
  focus?: boolean;
  reopen?: boolean;
};

const states: ComboboxState[] = [
  { name: "showing its placeholder" },
  { name: "filtering as you type", typed: "po" },
  { name: "finding no match", typed: "pox" },
  { name: "holding a choice", chosen: "pt" },
  { name: "focused", focus: true },
  { name: "reopened with a choice", chosen: "pt", reopen: true },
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
            noMatches='No country matches "{query}"'
          />
        </Field>
      </div>,
    );

    if (state.focus === true) {
      await userEvent.tab();
    }

    if (state.reopen === true) {
      await userEvent.click(showAll());
      await expect.element(screen.getByRole("listbox")).toBeInTheDocument();
      await expect
        .poll(
          () =>
            document
              .getAnimations()
              .filter((animation) => animation.playState === "running").length,
        )
        .toBe(0);
    }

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
