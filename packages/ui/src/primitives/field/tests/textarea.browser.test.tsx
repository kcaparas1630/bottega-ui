import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render, type RenderResult } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { scanRecord } from "../../../tokens/tests/wcag-criteria";
import { Field, Textarea } from "../index";

test("a textarea in a field is named by the field's label and described by its help", async () => {
  const screen = await render(
    <Field label="Delivery note" help="Where to leave the parcel">
      <Textarea />
    </Field>,
  );

  const textarea = screen.getByRole("textbox", { name: "Delivery note" });

  await expect
    .element(textarea)
    .toHaveAccessibleDescription("Where to leave the parcel");
  expect(textarea.element().tagName).toBe("TEXTAREA");
});

test("Enter starts a new line in a textarea instead of submitting its form", async () => {
  const submit = vi.fn((event: SubmitEvent) => {
    event.preventDefault();
  });
  const screen = await render(
    <form
      onSubmit={(event) => {
        submit(event.nativeEvent);
      }}
    >
      <Field label="Delivery note">
        <Textarea />
      </Field>
    </form>,
  );
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });

  await userEvent.click(textarea);
  await userEvent.keyboard("Ring twice{Enter}Leave by the door");

  await expect.element(textarea).toHaveValue("Ring twice\nLeave by the door");
  expect(submit).not.toHaveBeenCalled();
});

test("a textarea in a field with an error is invalid and described by the error", async () => {
  const screen = await render(
    <Field label="Delivery note" error="Keep it under 500 characters">
      <Textarea defaultValue="A very long note" />
    </Field>,
  );
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });

  await expect.element(textarea).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(textarea)
    .toHaveAccessibleDescription(/Keep it under 500 characters/);
});

test(
  "a textarea in a disabled field is skipped by Tab and cannot be typed into",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(
      <>
        <Field label="Delivery note" disabled>
          <Textarea />
        </Field>
        <button type="button">Continue</button>
      </>,
    );

    await userEvent.tab();

    await expect
      .element(screen.getByRole("button", { name: "Continue" }))
      .toHaveFocus();
    await expect
      .element(screen.getByRole("textbox", { name: "Delivery note" }))
      .toBeDisabled();
  },
);

function linesOf(count: number) {
  return Array.from(
    { length: count },
    (_, index) => `Line ${String(index + 1)}`,
  ).join("{Enter}");
}

function heightOf(element: Element) {
  return element.getBoundingClientRect().height;
}

test("a textarea grows with its text up to its most rows, then scrolls, and shrinks back when text is removed", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea rows={3} maxRows={6} />
    </Field>,
  );
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });
  const element = textarea.element();
  if (!(element instanceof HTMLTextAreaElement)) {
    throw new Error("The textarea is not a textarea.");
  }

  const atRest = heightOf(element);

  await userEvent.click(textarea);
  await userEvent.keyboard(linesOf(5));

  const withFiveLines = heightOf(element);

  await userEvent.keyboard(`{Enter}${linesOf(5)}`);

  const withTenLines = heightOf(element);

  await userEvent.clear(textarea);

  const cleared = heightOf(element);

  expect(withFiveLines).toBeGreaterThan(atRest);
  expect(withTenLines).toBeGreaterThan(withFiveLines);
  expect(withTenLines / atRest).toBeLessThanOrEqual(1.8);
  expect(cleared).toBe(atRest);
});

test("a textarea at its most rows lets the rest of the text scroll", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea rows={2} maxRows={3} />
    </Field>,
  );
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });

  await userEvent.click(textarea);
  await userEvent.keyboard(linesOf(8));

  expect(textarea.element().scrollHeight).toBeGreaterThan(
    textarea.element().clientHeight,
  );
});

test("a host can still reach the textarea through its ref", async () => {
  const reference = createRef<HTMLTextAreaElement>();

  await render(
    <Field label="Delivery note">
      <Textarea ref={reference} />
    </Field>,
  );

  expect(reference.current?.tagName).toBe("TEXTAREA");
});

test("a textarea fits a value the host sets without typing", async () => {
  function Prefilled({ value }: { value: string }) {
    return (
      <Field label="Delivery note">
        <Textarea rows={2} maxRows={6} value={value} readOnly />
      </Field>
    );
  }

  const screen = await render(<Prefilled value="One line" />);
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });
  const atRest = heightOf(textarea.element());

  await screen.rerender(<Prefilled value={"One\nTwo\nThree\nFour"} />);

  expect(heightOf(textarea.element())).toBeGreaterThan(atRest);
});

test("a textarea with a character limit shows and describes how many characters it holds out of the limit", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea characterLimit={40} />
    </Field>,
  );
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });

  await userEvent.click(textarea);
  await userEvent.keyboard("Hello");

  await expect.element(screen.getByText("5 of 40")).toBeVisible();
  await expect.element(textarea).toHaveAccessibleDescription(/5 of 40/);
});

function announcementOf(screen: RenderResult) {
  return screen.getByRole("status").element().textContent;
}

test("a textarea says nothing about its limit while it is far from it", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea characterLimit={40} />
    </Field>,
  );

  await userEvent.click(screen.getByRole("textbox"));
  await userEvent.keyboard("Hello");
  await new Promise((resolve) => setTimeout(resolve, 1200));

  expect(announcementOf(screen)).toBe("");
});

test("a textarea near its limit announces the characters left once typing pauses", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea characterLimit={20} />
    </Field>,
  );

  await userEvent.click(screen.getByRole("textbox"));
  await userEvent.keyboard("Ring twice, then wa");

  await expect
    .poll(() => announcementOf(screen), { timeout: 3000 })
    .toBe("1 character left");
});

test("a textarea past its limit marks its count and announces how many characters are too many", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea characterLimit={10} />
    </Field>,
  );

  await userEvent.click(screen.getByRole("textbox"));
  await userEvent.keyboard("Ring the bell");

  await expect
    .poll(() => announcementOf(screen), { timeout: 3000 })
    .toBe("3 characters too many");
  await expect
    .element(screen.getByText("13 of 10"))
    .toHaveAttribute("data-over-limit");
});

test("a textarea counts and announces in the language it is given", async () => {
  const screen = await render(
    <Field label="Nota de entrega">
      <Textarea
        characterLimit={10}
        countName={(length, limit) => `${String(length)} de ${String(limit)}`}
        remainingName={(remaining) =>
          remaining < 0
            ? `${String(-remaining)} caracteres de más`
            : `Quedan ${String(remaining)} caracteres`
        }
      />
    </Field>,
  );

  await userEvent.click(screen.getByRole("textbox"));
  await userEvent.keyboard("Toque el timbre");

  await expect.element(screen.getByText("15 de 10")).toBeVisible();
  await expect
    .poll(() => announcementOf(screen), { timeout: 3000 })
    .toBe("5 caracteres de más");
});

test("a textarea without a character limit shows no count and makes no announcements", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea />
    </Field>,
  );

  expect(screen.getByRole("status").query()).toBeNull();
  expect(screen.getByText(/^\d+ of \d+$/).query()).toBeNull();
});

test("every state of the textarea passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid gap-4 bg-stone-ground p-6">
      <Field label="Delivery note" help="Where to leave the parcel">
        <Textarea />
      </Field>
      <Field label="Gift message" help="Printed on the card">
        <Textarea characterLimit={10} defaultValue="Happy birthday, Ana" />
      </Field>
      <Field label="Instructions" error="Keep it under 500 characters">
        <Textarea defaultValue="Ring twice" />
      </Field>
      <Field
        label="Order notes"
        help="Locked while the order is placed"
        disabled
      >
        <Textarea defaultValue="Leave by the door" />
      </Field>
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/textarea.json",
  );
});

test("a textarea counts each character a person sees once, even an emoji built from several", async () => {
  const screen = await render(
    <Field label="Gift message">
      <Textarea characterLimit={40} defaultValue="Thanks 👍🏽 to José" />
    </Field>,
  );

  await expect.element(screen.getByText("16 of 40")).toBeVisible();
});

test("a textarea that starts past its limit stays silent until the person types", async () => {
  const screen = await render(
    <Field label="Gift message">
      <Textarea characterLimit={10} defaultValue="Happy birthday, Ana" />
    </Field>,
  );

  await new Promise((resolve) => setTimeout(resolve, 1200));

  await expect.element(screen.getByRole("status")).toHaveTextContent("");
});

test("resetting its form brings a textarea back to its starting height and count", async () => {
  const screen = await render(
    <form>
      <Field label="Delivery note">
        <Textarea rows={2} maxRows={6} characterLimit={100} defaultValue="Hi" />
      </Field>
      <button type="reset">Clear</button>
    </form>,
  );
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });
  const atRest = heightOf(textarea.element());

  await userEvent.click(textarea);
  await userEvent.keyboard(`{Enter}${linesOf(4)}`);
  await userEvent.click(screen.getByRole("button", { name: "Clear" }));

  await expect.poll(() => heightOf(textarea.element())).toBe(atRest);
  await expect.element(screen.getByText("2 of 100")).toBeVisible();
});

test("a textarea starts at three lines and grows to at most eight unless told otherwise", async () => {
  const screen = await render(
    <Field label="Delivery note">
      <Textarea />
    </Field>,
  );
  const textarea = screen.getByRole("textbox", { name: "Delivery note" });
  const lineHeight = Number.parseFloat(
    getComputedStyle(textarea.element()).lineHeight,
  );
  const atRest = heightOf(textarea.element());

  await userEvent.click(textarea);
  await userEvent.keyboard(linesOf(12));

  expect(Math.round((heightOf(textarea.element()) - atRest) / lineHeight)).toBe(
    5,
  );
});

test(
  "Tab moves focus into a textarea and Shift+Tab moves it back out",
  { meta: { criteria: ["2.1.2", "2.4.3"] } },
  async () => {
    const screen = await render(
      <>
        <button type="button">Back</button>
        <Field label="Delivery note">
          <Textarea />
        </Field>
      </>,
    );

    await userEvent.tab();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("textbox", { name: "Delivery note" }))
      .toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect
      .element(screen.getByRole("button", { name: "Back" }))
      .toHaveFocus();
  },
);
