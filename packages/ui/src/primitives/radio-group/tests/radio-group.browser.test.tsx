import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { scanRecord } from "../../../tokens/tests/wcag-criteria";
import { Radio, RadioGroup } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

function DeliverySpeed({
  onChoose,
  error,
  disabled,
}: {
  onChoose?: ((speed: string) => void) | undefined;
  error?: string | undefined;
  disabled?: boolean | undefined;
}) {
  return (
    <form data-testid="form">
      <RadioGroup
        legend="Delivery speed"
        help="Prices include VAT"
        error={error}
        disabled={disabled}
        name="speed"
        onValueChange={onChoose}
      >
        <Radio value="standard" label="Standard" help="3 to 5 working days" />
        <Radio value="express" label="Express" help="Next working day" />
        <Radio value="collect" label="Collect from the shop" disabled />
      </RadioGroup>
      <button type="button">Continue</button>
    </form>
  );
}

test("a radio group is named by its legend and described by its help, and each option by its own help", async () => {
  const screen = await render(<DeliverySpeed />);

  await expect
    .element(screen.getByRole("radiogroup", { name: "Delivery speed" }))
    .toHaveAccessibleDescription("Prices include VAT");
  await expect
    .element(screen.getByRole("radio", { name: "Express" }))
    .toHaveAccessibleDescription("Next working day");
});

test(
  "Tab enters a radio group once, arrow keys move and choose, skipping a disabled option, and Tab leaves it",
  { meta: { criteria: ["2.1.1", "2.1.2", "2.4.3"] } },
  async () => {
    const chosen: string[] = [];
    const screen = await render(
      <DeliverySpeed onChoose={(speed) => chosen.push(speed)} />,
    );

    await userEvent.tab();
    await expect
      .element(screen.getByRole("radio", { name: "Standard" }))
      .toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .element(screen.getByRole("radio", { name: "Express" }))
      .toBeChecked();
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .element(screen.getByRole("radio", { name: "Standard" }))
      .toHaveFocus();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Continue" }))
      .toHaveFocus();

    expect(chosen).toEqual(["express", "standard"]);
  },
);

test("pressing an option's label chooses it, and the chosen value is sent with the form", async () => {
  const screen = await render(<DeliverySpeed />);

  await screen.getByText("Express").click();

  const form = screen.getByTestId("form").element();

  await expect
    .element(screen.getByRole("radio", { name: "Express" }))
    .toBeChecked();
  expect(
    form instanceof HTMLFormElement ? new FormData(form).get("speed") : null,
  ).toBe("express");
});

test("a radio group with an error is invalid and described by it", async () => {
  const screen = await render(
    <DeliverySpeed error="Choose a delivery speed" />,
  );
  const group = screen.getByRole("radiogroup", { name: "Delivery speed" });

  await expect.element(group).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(group)
    .toHaveAccessibleDescription(/Choose a delivery speed/);
});

test("a required radio group tells assistive technology a choice is needed", async () => {
  const screen = await render(
    <RadioGroup legend="Delivery speed" required>
      <Radio value="standard" label="Standard" />
    </RadioGroup>,
  );

  await expect
    .element(screen.getByRole("radiogroup", { name: "Delivery speed" }))
    .toHaveAttribute("aria-required", "true");
});

test(
  "arrow keys wrap round a radio group in both directions, left and right as well as up and down",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const screen = await render(<DeliverySpeed />);

    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}");
    await expect
      .element(screen.getByRole("radio", { name: "Express" }))
      .toBeChecked();
    await userEvent.keyboard("{ArrowRight}");
    await expect
      .element(screen.getByRole("radio", { name: "Standard" }))
      .toBeChecked();
    await userEvent.keyboard("{ArrowLeft}");
    await expect
      .element(screen.getByRole("radio", { name: "Express" }))
      .toBeChecked();
  },
);

test(
  "a disabled radio group cannot be reached with Tab or chosen",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(<DeliverySpeed disabled />);

    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Continue" }))
      .toHaveFocus();
    await screen.getByText("Express").click({ force: true });
    await expect
      .element(screen.getByRole("radio", { name: "Express" }))
      .not.toBeChecked();
  },
);

function ChosenSpeed() {
  const [speed, setSpeed] = useState("express");

  return (
    <>
      <RadioGroup
        legend="Delivery speed"
        value={speed}
        onValueChange={setSpeed}
      >
        <Radio value="standard" label="Standard" />
        <Radio value="express" label="Express" />
      </RadioGroup>
      <output>{speed}</output>
    </>
  );
}

test(
  "a radio group whose host holds the choice starts on it, and Tab lands on the chosen option",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<ChosenSpeed />);

    await userEvent.tab();
    await expect
      .element(screen.getByRole("radio", { name: "Express" }))
      .toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("standard");
  },
);

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

test("choosing an option settles its inner dot in, and with reduced motion shows it at once", async () => {
  for (const motion of ["no-preference", "reduce"] as const) {
    await commands.emulateMotionPreference(motion);

    const screen = await render(<DeliverySpeed />);
    const express = screen.getByRole("radio", { name: "Express" });

    await express.click();
    await nextFrame();
    await nextFrame();

    expect(express.element().firstElementChild).not.toBeNull();
    expect(express.element().getAnimations({ subtree: true }).length > 0).toBe(
      motion === "no-preference",
    );
    await screen.unmount();
  }
});

test("every state of the radio group passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid gap-6 bg-stone-ground p-6">
      <DeliverySpeed />
      <RadioGroup legend="Gift wrap" error="Choose one" defaultValue="none">
        <Radio value="none" label="No wrapping" />
        <Radio value="paper" label="Brown paper" />
      </RadioGroup>
      <RadioGroup legend="Signature" disabled defaultValue="yes">
        <Radio value="yes" label="Ask for a signature" />
      </RadioGroup>
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/radio-group.json",
  );
});
