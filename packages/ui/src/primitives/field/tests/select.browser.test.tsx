import { useState } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Field, Select } from "../index";

const cities = [
  { value: "madrid", label: "Madrid" },
  { value: "sevilla", label: "Sevilla" },
  { value: "valencia", label: "Valencia" },
  { value: "bilbao", label: "Bilbao", disabled: true },
  { value: "zaragoza", label: "Zaragoza" },
];

function CityField({
  onChoose,
  error,
  disabled,
}: {
  onChoose?: ((city: string | null) => void) | undefined;
  error?: string | undefined;
  disabled?: boolean | undefined;
}) {
  return (
    <form data-testid="form">
      <Field
        label="City"
        help="We deliver to these cities"
        error={error}
        disabled={disabled}
      >
        <Select
          name="city"
          placeholder="Choose a city"
          options={cities}
          onValueChange={onChoose}
        />
      </Field>
      <button type="button">Continue</button>
    </form>
  );
}

test("a select in a field is named by the field's label, described by its help, and shows its placeholder", async () => {
  const screen = await render(<CityField />);
  const trigger = screen.getByRole("combobox", { name: "City" });

  await expect
    .element(trigger)
    .toHaveAccessibleDescription("We deliver to these cities");
  await expect.element(trigger).toHaveTextContent("Choose a city");
});

test(
  "the keyboard opens a select, reaches a disabled option without choosing it, chooses with Enter and returns focus to the trigger",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const chosen: (string | null)[] = [];
    const screen = await render(
      <CityField onChoose={(city) => chosen.push(city)} />,
    );
    const trigger = screen.getByRole("combobox", { name: "City" });

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(screen.getByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{ArrowUp}");
    await expect
      .element(screen.getByRole("option", { name: "Bilbao" }))
      .toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(screen.getByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{ArrowUp}");
    await expect
      .element(screen.getByRole("option", { name: "Valencia" }))
      .toHaveFocus();
    await userEvent.keyboard("{Enter}");

    await expect.element(screen.getByRole("listbox")).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    await expect.element(trigger).toHaveTextContent("Valencia");
    expect(chosen).toEqual(["valencia"]);
  },
);

test(
  "Escape closes a select without choosing",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const choose = vi.fn();
    const screen = await render(<CityField onChoose={choose} />);

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Escape}");

    await expect.element(screen.getByRole("listbox")).not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("combobox", { name: "City" }))
      .toHaveTextContent("Choose a city");
    expect(choose).not.toHaveBeenCalled();
  },
);

test(
  "typing a city's first letters in an open select moves to it",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const screen = await render(<CityField />);

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("za");

    await expect
      .element(screen.getByRole("option", { name: "Zaragoza" }))
      .toHaveFocus();
  },
);

test("the chosen option is marked selected and carries the done mark, and its value goes with the form", async () => {
  const screen = await render(<CityField />);

  await screen.getByRole("combobox", { name: "City" }).click();
  await screen.getByRole("option", { name: "Sevilla" }).click();
  await screen.getByRole("combobox", { name: "City" }).click();

  const sevilla = screen.getByRole("option", { name: "Sevilla" });
  const form = screen.getByTestId("form").element();

  await expect.element(sevilla).toHaveAttribute("aria-selected", "true");
  expect(sevilla.element().querySelector("svg")).not.toBeNull();
  expect(
    form instanceof HTMLFormElement ? new FormData(form).get("city") : null,
  ).toBe("sevilla");
});

test("a select in a field with an error is invalid and described by the error", async () => {
  const screen = await render(
    <CityField error="Choose the city to deliver to" />,
  );
  const trigger = screen.getByRole("combobox", { name: "City" });

  await expect.element(trigger).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(trigger)
    .toHaveAccessibleDescription(/Choose the city to deliver to/);
});

test("a select in a disabled field is skipped by Tab and does not open", async () => {
  const screen = await render(<CityField disabled />);

  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Continue" }))
    .toHaveFocus();
  await screen.getByRole("combobox", { name: "City" }).click({ force: true });
  await expect.element(screen.getByRole("listbox")).not.toBeInTheDocument();
});

test("every state of the select passes an accessibility scan, open and closed", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid gap-4 bg-stone-ground p-6">
      <CityField />
      <Field label="Region" error="Choose a region">
        <Select options={cities} defaultValue="madrid" />
      </Field>
    </div>,
  );

  const closed = await axe.run(screen.container);

  await screen.getByRole("combobox", { name: "City" }).click();
  await expect.element(screen.getByRole("listbox")).toBeVisible();
  await expect
    .poll(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    )
    .toBe(0);

  const open = await axe.run(screen.getByRole("listbox").element());

  expect([...closed.violations, ...open.violations]).toEqual([]);

  await expect(scanRecord(closed, open)).toMatchFileSnapshot(
    "../../../../accessibility/select.json",
  );
});

test("a disabled select greys its arrow along with its text", async () => {
  const screen = await render(
    <Field label="City" disabled>
      <Select options={cities} defaultValue="madrid" />
    </Field>,
  );
  const trigger = screen.getByRole("combobox", { name: "City" }).element();
  const arrow = trigger.querySelector("svg");

  expect(arrow ? getComputedStyle(arrow).color : "").toBe(
    getComputedStyle(trigger).color,
  );
});

test("every option is at least 44 pixels tall, so it can be pressed by touch", async () => {
  const screen = await render(<CityField />);

  await screen.getByRole("combobox", { name: "City" }).click();

  for (const option of screen.getByRole("option").elements()) {
    expect(option.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  }
});

function HeldCity() {
  const [city, setCity] = useState<string | null>("madrid");

  return (
    <>
      <Field label="City">
        <Select
          placeholder="Choose a city"
          options={cities}
          value={city}
          onValueChange={setCity}
        />
      </Field>
      <button
        type="button"
        onClick={() => {
          setCity(null);
        }}
      >
        Clear
      </button>
    </>
  );
}

test("a select whose host holds the choice shows it, and shows the placeholder again when the host clears it", async () => {
  const screen = await render(<HeldCity />);
  const trigger = screen.getByRole("combobox", { name: "City" });

  await expect.element(trigger).toHaveTextContent("Madrid");
  await screen.getByRole("button", { name: "Clear" }).click();
  await expect.element(trigger).toHaveTextContent("Choose a city");
});

test("a select with nothing chosen sends an empty value with its form", async () => {
  const screen = await render(<CityField />);
  const form = screen.getByTestId("form").element();

  expect(
    form instanceof HTMLFormElement ? new FormData(form).get("city") : null,
  ).toBe("");
});
