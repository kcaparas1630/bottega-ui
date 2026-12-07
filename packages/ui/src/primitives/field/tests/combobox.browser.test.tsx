import { expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Combobox, Field } from "../index";

const coteDIvoire = "Côte d’Ivoire".normalize("NFD");

const countries = [
  { value: "es", label: "Spain" },
  { value: "pl", label: "Poland" },
  { value: "pt", label: "Portugal" },
  { value: "sg", label: "Singapore" },
  { value: "ie", label: "Ireland" },
  { value: "bv", label: "Bouvet Island (Norway)" },
  { value: "cw", label: "Curaçao" },
  { value: "ci", label: coteDIvoire },
];

function CountryField({
  onChoose,
  error,
  disabled,
  defaultValue,
}: {
  onChoose?: ((country: string | null) => void) | undefined;
  error?: string | undefined;
  disabled?: boolean | undefined;
  defaultValue?: string | undefined;
}) {
  return (
    <form data-testid="form">
      <Field
        label="Country"
        help="Where we ship your order."
        error={error}
        disabled={disabled}
      >
        <Combobox
          name="country"
          placeholder="Search countries"
          options={countries}
          defaultValue={defaultValue}
          onValueChange={onChoose}
          noMatches='No country matches "{query}"'
        />
      </Field>
      <button type="button">Continue</button>
    </form>
  );
}

function showAll() {
  const button = document.querySelector('[aria-label="Show all"]');

  if (button === null) {
    throw new Error("The combobox has no Show all button.");
  }

  return button;
}

function optionNames() {
  return [...document.querySelectorAll('[role="option"]')].map(
    (option) => option.textContent,
  );
}

function statusText() {
  return [...document.querySelectorAll('[role="status"]')]
    .map((status) => status.textContent)
    .join(" | ");
}

test("typing filters the countries to those whose name holds the typed letters anywhere, ignoring capitals", async () => {
  const screen = await render(<CountryField />);

  await screen.getByRole("combobox", { name: "Country" }).fill("PO");

  await expect.element(screen.getByRole("listbox")).toBeVisible();
  await expect.poll(optionNames).toEqual(["Poland", "Portugal", "Singapore"]);
});

test("typing without accents finds a name with them, and the typed letters are marked in it", async () => {
  const screen = await render(<CountryField />);

  await screen.getByRole("combobox", { name: "Country" }).fill("curac");

  await expect.poll(optionNames).toEqual(["Curaçao"]);
  expect(
    screen
      .getByRole("option", { name: "Curaçao" })
      .element()
      .querySelector("span span")?.textContent,
  ).toBe("Curaç");
});

test("a name with an accent before the typed letters marks exactly those letters", async () => {
  const screen = await render(<CountryField />);

  await screen.getByRole("combobox", { name: "Country" }).fill("ivo");

  await expect
    .element(screen.getByRole("option", { name: coteDIvoire }))
    .toBeVisible();
  expect(
    screen
      .getByRole("option", { name: coteDIvoire })
      .element()
      .querySelector("span span")?.textContent,
  ).toBe("Ivo");
});

test("typed brackets and dots are matched as plain letters", async () => {
  const screen = await render(<CountryField />);

  await screen.getByRole("combobox", { name: "Country" }).fill("(nor");

  await expect.poll(optionNames).toEqual(["Bouvet Island (Norway)"]);

  await screen.getByRole("combobox", { name: "Country" }).fill(".");

  await expect.poll(optionNames).toEqual([]);
});

test(
  "Enter chooses the first match, fills the input, closes the list and sends the value with the form",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const chosen: (string | null)[] = [];
    const screen = await render(
      <CountryField onChoose={(country) => chosen.push(country)} />,
    );
    const input = screen.getByRole("combobox", { name: "Country" });

    await userEvent.tab();
    await userEvent.keyboard("port");
    await userEvent.keyboard("{Enter}");

    await expect.element(input).toHaveValue("Portugal");
    await expect.element(screen.getByRole("listbox")).not.toBeInTheDocument();
    expect(chosen).toEqual(["pt"]);

    const form = screen.getByTestId("form").element();

    expect(
      form instanceof HTMLFormElement
        ? new FormData(form).get("country")
        : null,
    ).toBe("pt");
  },
);

test("a click on a row chooses it", async () => {
  const screen = await render(<CountryField />);
  const input = screen.getByRole("combobox", { name: "Country" });

  await input.fill("land");
  await screen.getByRole("option", { name: "Ireland" }).click();

  await expect.element(input).toHaveValue("Ireland");
});

test("typed letters that were not chosen are dropped when focus leaves, putting back the last choice", async () => {
  const screen = await render(<CountryField defaultValue="pl" />);
  const input = screen.getByRole("combobox", { name: "Country" });

  await expect.element(input).toHaveValue("Poland");
  await input.fill("Portu");
  await userEvent.click(document.body, { position: { x: 1200, y: 700 } });

  await expect.element(input).toHaveValue("Poland");
});

test("typed letters with nothing chosen leave an empty input when focus leaves", async () => {
  const screen = await render(<CountryField />);
  const input = screen.getByRole("combobox", { name: "Country" });

  await input.fill("Portu");
  await userEvent.click(document.body, { position: { x: 1200, y: 700 } });

  await expect.element(input).toHaveValue("");
});

test("reopening a combobox that holds a choice shows every row, with the chosen one marked", async () => {
  const screen = await render(<CountryField defaultValue="pt" />);

  await userEvent.click(showAll());

  await expect.poll(optionNames).toHaveLength(countries.length);
  await expect
    .element(screen.getByRole("option", { name: "Portugal" }))
    .toHaveAttribute("aria-selected", "true");
  await expect
    .element(screen.getByRole("option", { name: "Portugal" }))
    .toHaveAttribute("data-chosen");
});

test("the clear button shows only once something is chosen", async () => {
  const screen = await render(<CountryField />);

  await expect
    .element(screen.getByRole("button", { name: "Clear" }))
    .not.toBeInTheDocument();

  await screen.getByRole("combobox", { name: "Country" }).fill("spa");
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("button", { name: "Clear" }))
    .toBeInTheDocument();
});

test("a disabled combobox holding a choice has no clear button", async () => {
  const disabled = await render(<CountryField disabled defaultValue="pt" />);

  await expect
    .element(disabled.getByRole("combobox", { name: "Country" }))
    .toHaveValue("Portugal");
  await expect
    .element(disabled.getByRole("button", { name: "Clear" }))
    .not.toBeInTheDocument();
});

test("a required combobox is marked required and a form will not send it empty", async () => {
  const screen = await render(
    <form data-testid="required-form">
      <Field label="Country">
        <Combobox name="country" options={countries} required />
      </Field>
    </form>,
  );
  const form = screen.getByTestId("required-form").element();

  await expect
    .element(screen.getByRole("combobox", { name: "Country" }))
    .toBeRequired();
  expect(form instanceof HTMLFormElement ? form.checkValidity() : true).toBe(
    false,
  );
});

test("the clear button empties the choice and puts focus back in the input", async () => {
  const chosen: (string | null)[] = [];
  const screen = await render(
    <CountryField
      defaultValue="pt"
      onChoose={(country) => chosen.push(country)}
    />,
  );
  const input = screen.getByRole("combobox", { name: "Country" });

  await screen.getByRole("button", { name: "Clear" }).click();

  await expect.element(input).toHaveValue("");
  await expect.element(input).toHaveFocus();
  expect(chosen).toEqual([null]);
});

test(
  "the down arrow opens the list, the arrows move through rows, and Escape closes it, dropping what was typed",
  { meta: { criteria: ["2.1.1", "2.1.2"] } },
  async () => {
    const screen = await render(<CountryField />);
    const input = screen.getByRole("combobox", { name: "Country" });

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(screen.getByRole("listbox")).toBeVisible();
    await expect
      .element(screen.getByRole("option", { name: "Spain" }))
      .toHaveAttribute("data-highlighted");
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .element(screen.getByRole("option", { name: "Poland" }))
      .toHaveAttribute("data-highlighted");

    await userEvent.keyboard("{Escape}");
    await expect.element(screen.getByRole("listbox")).not.toBeInTheDocument();
    await expect.element(input).toHaveFocus();

    await userEvent.keyboard("sp");
    await expect.element(screen.getByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect.element(screen.getByRole("listbox")).not.toBeInTheDocument();
    await expect.element(input).toHaveValue("");
  },
);

test(
  "a screen reader is told how many countries match, or that none do",
  { meta: { criteria: ["4.1.3"] } },
  async () => {
    const screen = await render(<CountryField />);
    const input = screen.getByRole("combobox", { name: "Country" });

    await input.fill("po");
    await expect.poll(statusText).toContain("3 matches");

    await input.fill("pox");
    await expect.poll(statusText).toContain('No country matches "pox"');
  },
);

test("a combobox in a field is named by its label, described by its help, and shows its placeholder", async () => {
  const screen = await render(<CountryField />);
  const input = screen.getByRole("combobox", { name: "Country" });

  await expect
    .element(input)
    .toHaveAccessibleDescription("Where we ship your order.");
  await expect
    .element(input)
    .toHaveAttribute("placeholder", "Search countries");
});

test("a combobox in a field with an error is invalid and described by the error", async () => {
  const screen = await render(<CountryField error="Choose a country." />);
  const input = screen.getByRole("combobox", { name: "Country" });

  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await expect.element(input).toHaveAccessibleDescription(/Choose a country\./);
});

test("a combobox in a disabled field is skipped by Tab and cannot be typed in", async () => {
  const screen = await render(<CountryField disabled />);

  await expect
    .element(screen.getByRole("combobox", { name: "Country" }))
    .toBeDisabled();
  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Continue" }))
    .toHaveFocus();
});

test("every state of the combobox passes an accessibility scan, open and closed", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");
  const screen = await render(
    <main>
      <CountryField defaultValue="pt" />
      <CountryField error="Choose a country." />
      <CountryField disabled />
    </main>,
  );

  const closed = await axe.run(document.body);

  expect(closed.violations).toEqual([]);

  await screen.getByRole("combobox", { name: "Country" }).first().fill("po");
  await expect.element(screen.getByRole("listbox")).toBeVisible();

  const open = await axe.run(screen.getByRole("listbox").element());

  expect(open.violations).toEqual([]);

  await expect(scanRecord(closed)).toMatchFileSnapshot(
    "../../../../accessibility/combobox.json",
  );
  await commands.emulateMotionPreference("no-preference");
});
