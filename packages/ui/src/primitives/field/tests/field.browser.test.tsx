import { useState, type CSSProperties } from "react";
import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { scanRecord } from "../../../tokens/tests/wcag-criteria";
import { Button } from "../../button";
import { Field, TextInput } from "../index";

test("a text input is found by its field's label and described by its help text", async () => {
  const screen = await render(
    <Field label="Email" help="For the delivery updates">
      <TextInput defaultValue="maria@okafor.es" />
    </Field>,
  );

  await expect
    .element(screen.getByRole("textbox", { name: "Email" }))
    .toHaveAccessibleDescription("For the delivery updates");
});

test("a field with an error marks its input invalid and describes it by the error", async () => {
  const screen = await render(
    <Field
      label="Email"
      help="For the delivery updates"
      error="Add the ending, like name@example.com"
    >
      <TextInput defaultValue="maria@okafor" />
    </Field>,
  );
  const input = screen.getByRole("textbox", { name: "Email" });

  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  expect(describedTextOf(input.element())).toContain(
    "Add the ending, like name@example.com",
  );
});

test(
  "a disabled field cannot be reached with Tab or typed into",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(
      <>
        <Field label="Country" help="Delivery is within Spain only" disabled>
          <TextInput defaultValue="Spain" />
        </Field>
        <Field label="Postcode">
          <TextInput defaultValue="28004" />
        </Field>
      </>,
    );
    const country = screen.getByRole("textbox", { name: "Country" });

    await userEvent.tab();
    await expect
      .element(screen.getByRole("textbox", { name: "Postcode" }))
      .toHaveFocus();
    await expect.element(country).toBeDisabled();
    await expect.element(country).toHaveValue("Spain");
  },
);

function DeliveryForm({
  initialEmail = "maria@okafor",
}: {
  initialEmail?: string;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(
          email.includes(".")
            ? undefined
            : "Add the ending, like name@example.com",
        );
      }}
    >
      <Field label="Email" error={error}>
        <TextInput
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
        />
      </Field>
      <Button type="submit" variant="primary">
        Continue to payment
      </Button>
    </form>
  );
}

function isShaking(input: Element) {
  return input
    .getAnimations()
    .some(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === "field-shake",
    );
}

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

test("a failed submit shakes the invalid input, and every further failed submit shakes it again", async () => {
  const screen = await render(<DeliveryForm />);
  const input = screen.getByRole("textbox", { name: "Email" }).element();
  const submit = screen.getByRole("button", { name: "Continue to payment" });

  await submit.click();
  await expect.poll(() => isShaking(input)).toBe(true);
  await expect.poll(() => isShaking(input), { timeout: 1000 }).toBe(false);

  await submit.click();
  await expect.poll(() => isShaking(input)).toBe(true);
});

test("a failed submit does not shake the input when motion is reduced, but still shows the error", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<DeliveryForm />);
  const input = screen.getByRole("textbox", { name: "Email" });

  await screen.getByRole("button", { name: "Continue to payment" }).click();

  await expect
    .element(input)
    .toHaveAccessibleDescription("Add the ending, like name@example.com");
  expect(isShaking(input.element())).toBe(false);
});

test("an error stays while the value is still wrong and clears once a submit finds it fixed", async () => {
  const screen = await render(<DeliveryForm />);
  const input = screen.getByRole("textbox", { name: "Email" });
  const submit = screen.getByRole("button", { name: "Continue to payment" });

  await submit.click();
  await userEvent.type(input, "@");
  await expect.element(input).toHaveAttribute("aria-invalid", "true");

  await userEvent.clear(input);
  await userEvent.type(input, "maria@okafor.es");
  await submit.click();

  await expect.element(input).not.toHaveAttribute("aria-invalid");
});

test("every state of the field passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid w-96 gap-4 bg-stone-ground p-6">
      <Field label="Full name" help="As it appears on the parcel">
        <TextInput defaultValue="Maria Okafor" />
      </Field>
      <Field label="Email" error="Add the ending, like name@example.com">
        <TextInput defaultValue="maria@okafor" />
      </Field>
      <Field label="Country" help="Delivery is within Spain only" disabled>
        <TextInput defaultValue="Spain" />
      </Field>
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/field.json",
  );
});

test("a submit that finds the value fixed clears the error without shaking the input", async () => {
  const screen = await render(<DeliveryForm />);
  const input = screen.getByRole("textbox", { name: "Email" });
  const submit = screen.getByRole("button", { name: "Continue to payment" });

  await submit.click();
  await expect
    .poll(() => isShaking(input.element()), { timeout: 1000 })
    .toBe(false);
  await userEvent.type(input, ".es");
  await submit.click();

  await expect.element(input).not.toHaveAttribute("aria-invalid");
  expect(isShaking(input.element())).toBe(false);
});

test("an error that appears without a submit does not shake the input", async () => {
  const screen = await render(
    <Field label="Email" error={undefined}>
      <TextInput defaultValue="maria@okafor" />
    </Field>,
  );

  await screen.rerender(
    <Field label="Email" error="Add the ending, like name@example.com">
      <TextInput defaultValue="maria@okafor" />
    </Field>,
  );

  const input = screen.getByRole("textbox", { name: "Email" });

  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  expect(isShaking(input.element())).toBe(false);
});

test(
  "a failed submit moves focus to the invalid input, with or without reduced motion",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    await commands.emulateMotionPreference("reduce");

    const screen = await render(<DeliveryForm />);
    const input = screen.getByRole("textbox", { name: "Email" });
    const submit = screen.getByRole("button", { name: "Continue to payment" });

    await submit.click();
    await expect.element(input).toHaveFocus();

    await submit.click();
    await expect.element(input).toHaveFocus();
  },
);

const pinnedActionsHeight = 120;

const clearedForPinnedActions: CSSProperties &
  Record<"--field-clearance", string> = {
  "--field-clearance": `${String(pinnedActionsHeight)}px`,
};

function FormBehindPinnedActions() {
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError("Use the 3 digits on the back");
      }}
    >
      <div className="h-[calc(100vh-110px)]" />
      <Field label="Security code" error={error}>
        <TextInput defaultValue="" />
      </Field>
      <div className="h-[30vh]" />
      <div
        className="fixed inset-x-0 bottom-0 h-[120px] bg-panel-white"
        data-testid="pinned-actions"
      >
        <Button type="submit" variant="primary">
          Continue to review
        </Button>
      </div>
    </form>
  );
}

test("a failed submit brings the invalid input into view clear of actions pinned to the bottom of the screen", async () => {
  await page.viewport(390, 844);

  const screen = await render(<FormBehindPinnedActions />);
  const input = screen.getByRole("textbox", { name: "Security code" });
  const pinnedActionsTop = window.innerHeight - pinnedActionsHeight;

  await screen.getByRole("button", { name: "Continue to review" }).click();
  await expect.element(input).toHaveFocus();

  await expect
    .poll(() => {
      const box = input.element().getBoundingClientRect();

      return box.top >= 0 && box.bottom <= pinnedActionsTop;
    })
    .toBe(true);
});

test("a host that sets the field clearance to the height of its pinned actions keeps a field reached with Tab clear of them", async () => {
  await page.viewport(390, 844);

  const screen = await render(
    <div style={clearedForPinnedActions}>
      <FormBehindPinnedActions />
    </div>,
  );
  const input = screen.getByRole("textbox", { name: "Security code" });
  const pinnedActionsTop = window.innerHeight - pinnedActionsHeight;

  await userEvent.tab();
  await expect.element(input).toHaveFocus();

  await expect
    .poll(
      () => input.element().getBoundingClientRect().bottom <= pinnedActionsTop,
    )
    .toBe(true);
});

function doneMarkOf(container: Element) {
  return container.querySelector("[data-done-mark]");
}

function PostcodeForm() {
  const [postcode, setPostcode] = useState("28O04");
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(
          /^\d{5}$/.test(postcode)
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
            setError(undefined);
          }}
        />
      </Field>
      <Button type="submit">Continue to payment</Button>
    </form>
  );
}

test("a field shows the done mark beside its help once a submit finds its error corrected", async () => {
  const screen = await render(<PostcodeForm />);
  const input = screen.getByRole("textbox", { name: "Postcode" });
  const submit = screen.getByRole("button", { name: "Continue to payment" });

  expect(doneMarkOf(screen.container)).toBeNull();

  await submit.click();
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await userEvent.clear(input);
  await userEvent.type(input, "28004");
  await submit.click();

  await expect.poll(() => doneMarkOf(screen.container)).not.toBeNull();
  expect(
    doneMarkOf(screen.container)?.closest("[aria-hidden='true']"),
  ).not.toBeNull();
});

test("a field whose error is cleared while its value is still wrong does not show the done mark", async () => {
  const screen = await render(<PostcodeForm />);
  const input = screen.getByRole("textbox", { name: "Postcode" });

  await screen.getByRole("button", { name: "Continue to payment" }).click();
  await userEvent.type(input, "9");
  await expect.element(input).not.toHaveAttribute("aria-invalid");

  expect(doneMarkOf(screen.container)).toBeNull();
});

test("the done mark settles in without moving when motion is reduced", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<PostcodeForm />);
  const input = screen.getByRole("textbox", { name: "Postcode" });
  const submit = screen.getByRole("button", { name: "Continue to payment" });

  await submit.click();
  await userEvent.clear(input);
  await userEvent.type(input, "28004");
  await submit.click();
  await expect.poll(() => doneMarkOf(screen.container)).not.toBeNull();

  expect(doneMarkOf(screen.container)?.getAnimations()).toEqual([]);
});

function describedTextOf(input: Element) {
  return (input.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" ");
}

test("an invalid field with help text keeps the help visible and described, with the error below it", async () => {
  const screen = await render(
    <Field
      label="Postcode"
      help="Sets the delivery cost"
      error="Use the five digits of the postcode"
    >
      <TextInput defaultValue="28O04" />
    </Field>,
  );
  const input = screen.getByRole("textbox", { name: "Postcode" }).element();
  const help = screen.getByText("Sets the delivery cost").element();
  const error = screen
    .getByText("Use the five digits of the postcode")
    .element();

  expect(describedTextOf(input)).toContain("Sets the delivery cost");
  expect(describedTextOf(input)).toContain(
    "Use the five digits of the postcode",
  );
  expect(help.getBoundingClientRect().height).toBeGreaterThan(0);
  expect(error.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    help.getBoundingClientRect().bottom,
  );
});

function DeliveryCostForm({ help }: { help?: string | undefined }) {
  const [postcode, setPostcode] = useState("28004");
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      className="w-80"
      onSubmit={(event) => {
        event.preventDefault();
        setError(
          /^\d{5}$/.test(postcode)
            ? undefined
            : "Use the five digits of the postcode",
        );
      }}
    >
      <Field label="Postcode" help={help} error={error}>
        <TextInput
          value={postcode}
          onChange={(event) => {
            setPostcode(event.target.value);
          }}
        />
      </Field>
      <Button type="submit" variant="primary">
        Continue to payment
      </Button>
    </form>
  );
}

function fieldHeightOf(input: Element) {
  return (
    input.closest("[data-bottega-field]")?.getBoundingClientRect().height ?? 0
  );
}

test.each(["Sets the delivery cost", undefined])(
  "a field in a form keeps no empty error row until the form is first submitted (help: %s)",
  async (help) => {
    const screen = await render(<DeliveryCostForm help={help} />);
    const input = screen.getByRole("textbox", { name: "Postcode" }).element();
    const heightBeforeSubmit = fieldHeightOf(input);

    await screen.getByRole("button", { name: "Continue to payment" }).click();

    await expect
      .poll(() => fieldHeightOf(input))
      .toBeGreaterThan(heightBeforeSubmit);
  },
);

test.each(["Sets the delivery cost", undefined])(
  "after a form's first submit, an error appearing or clearing under a field does not change the field's height (help: %s)",
  async (help) => {
    const screen = await render(<DeliveryCostForm help={help} />);
    const input = screen.getByRole("textbox", { name: "Postcode" });
    const submit = screen.getByRole("button", { name: "Continue to payment" });
    const heightBeforeSubmit = fieldHeightOf(input.element());

    await submit.click();
    await expect
      .poll(() => fieldHeightOf(input.element()))
      .toBeGreaterThan(heightBeforeSubmit);

    const heightWithoutError = fieldHeightOf(input.element());

    await userEvent.fill(input, "28O04");
    await submit.click();
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    expect(fieldHeightOf(input.element())).toBe(heightWithoutError);

    await userEvent.fill(input, "28004");
    await submit.click();
    await expect.element(input).not.toHaveAttribute("aria-invalid");
    expect(fieldHeightOf(input.element())).toBe(heightWithoutError);
  },
);

test("a field outside a form keeps no empty row for an error it does not have", async () => {
  const stage = (error?: string) => (
    <div className="w-80">
      <Field label="Postcode" help="Sets the delivery cost" error={error}>
        <TextInput defaultValue="28O04" />
      </Field>
    </div>
  );
  const screen = await render(stage());
  const input = screen.getByRole("textbox", { name: "Postcode" }).element();
  const heightWithoutError = fieldHeightOf(input);

  await screen.rerender(stage("Use the five digits of the postcode"));

  expect(fieldHeightOf(input)).toBeGreaterThan(heightWithoutError);
});

test("stacked fields keep at least twice their label's gap between them when the host sets no gap of its own", async () => {
  const screen = await render(
    <div className="grid w-80 gap-0">
      <Field label="City" help="Town or city">
        <TextInput defaultValue="Madrid" />
      </Field>
      <Field label="Postcode" help="Sets the delivery cost">
        <TextInput defaultValue="28004" />
      </Field>
    </div>,
  );
  const cityLabel = screen.getByText("City").element();
  const cityInput = screen.getByRole("textbox", { name: "City" }).element();
  const cityLastRow = cityInput.parentElement?.lastElementChild;
  const postcodeLabel = screen.getByText("Postcode").element();
  const labelGap =
    cityInput.getBoundingClientRect().top -
    cityLabel.getBoundingClientRect().bottom;
  const gapBetweenFields =
    postcodeLabel.getBoundingClientRect().top -
    (cityLastRow?.getBoundingClientRect().bottom ?? 0);

  expect(gapBetweenFields).toBeGreaterThanOrEqual(2 * labelGap);
});

test("the last field in a stack keeps no stack space below itself", async () => {
  const screen = await render(
    <div className="grid w-80" data-testid="stack">
      <Field label="City" help="Town or city">
        <TextInput defaultValue="Madrid" />
      </Field>
      <Field label="Postcode" help="Sets the delivery cost">
        <TextInput defaultValue="28004" />
      </Field>
    </div>,
  );
  const stack = screen.getByTestId("stack").element();
  const lastField = stack.lastElementChild;

  expect(getComputedStyle(lastField ?? stack).paddingBottom).toBe("0px");
});
