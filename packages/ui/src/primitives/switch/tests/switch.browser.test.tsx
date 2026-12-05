import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { scanRecord } from "../../../tokens/tests/wcag-criteria";
import { Switch } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

test(
  "a switch is named by its label, and Space or Enter switches it at once",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const change = vi.fn();
    const screen = await render(
      <Switch label="Delivery updates by text" onCheckedChange={change} />,
    );
    const control = screen.getByRole("switch", {
      name: "Delivery updates by text",
    });

    await userEvent.tab();
    await expect.element(control).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect.element(control).toBeChecked();
    await userEvent.keyboard("{Enter}");
    await expect.element(control).not.toBeChecked();

    expect(change.mock.calls).toEqual([[true], [false]]);
  },
);

test("pressing a switch's label switches it, and its help describes it", async () => {
  const screen = await render(
    <Switch label="Delivery updates by text" help="We send one text a day" />,
  );
  const control = screen.getByRole("switch", {
    name: "Delivery updates by text",
  });

  await screen.getByText("Delivery updates by text").click();

  await expect.element(control).toBeChecked();
  await expect
    .element(control)
    .toHaveAccessibleDescription("We send one text a day");
});

test(
  "a disabled switch is skipped by Tab and cannot be switched",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(
      <>
        <Switch label="Delivery updates by text" disabled />
        <button type="button">Save</button>
      </>,
    );

    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Save" }))
      .toHaveFocus();
    await screen.getByText("Delivery updates by text").click({ force: true });
    await expect.element(screen.getByRole("switch")).not.toBeChecked();
  },
);

test("a switch that is off sends nothing with its form", async () => {
  const screen = await render(
    <form data-testid="form">
      <Switch label="Delivery updates by text" name="updates" />
    </form>,
  );
  const form = screen.getByTestId("form").element();

  expect(
    form instanceof HTMLFormElement ? new FormData(form).get("updates") : "",
  ).toBeNull();
});

function HeldSwitch() {
  const [on, setOn] = useState(false);
  const [asked, setAsked] = useState(0);

  return (
    <>
      <Switch
        label="Delivery updates by text"
        checked={on}
        onCheckedChange={() => {
          setAsked(asked + 1);
        }}
      />
      <button
        type="button"
        onClick={() => {
          setOn(!on);
        }}
      >
        Apply
      </button>
      <output>{asked}</output>
    </>
  );
}

test("a switch whose host holds its state stays where the host puts it", async () => {
  const screen = await render(<HeldSwitch />);
  const control = screen.getByRole("switch", {
    name: "Delivery updates by text",
  });

  await control.click();
  await expect.element(screen.getByRole("status")).toHaveTextContent("1");
  await expect.element(control).not.toBeChecked();
  await screen.getByRole("button", { name: "Apply" }).click();
  await expect.element(control).toBeChecked();
});

test("a switch that is on sends its name with its form", async () => {
  const screen = await render(
    <form data-testid="form">
      <Switch label="Delivery updates by text" name="updates" defaultChecked />
    </form>,
  );
  const form = screen.getByTestId("form").element();

  expect(
    form instanceof HTMLFormElement ? new FormData(form).get("updates") : null,
  ).toBe("on");
});

function thumbOf(control: Element) {
  const thumb = control.querySelector("[data-switch-thumb]");
  if (!thumb) {
    throw new Error("The switch has no thumb.");
  }

  return thumb;
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

test("switching on sends the thumb travelling to the other stop", async () => {
  const screen = await render(
    <div className="pointer-events-none">
      <Switch label="Delivery updates by text" />
    </div>,
  );
  const control = screen.getByRole("switch").element();
  const atRest = thumbOf(control).getBoundingClientRect().left;

  await userEvent.tab();
  await userEvent.keyboard(" ");
  await nextFrame();
  await nextFrame();

  expect(thumbOf(control).getAnimations().length).toBeGreaterThan(0);
  await expect
    .poll(() => thumbOf(control).getBoundingClientRect().left - atRest)
    .toBe(20);
});

test("a switch that starts on, or switches with reduced motion, moves its thumb without motion", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(
    <div className="pointer-events-none">
      <Switch label="Delivery updates by text" />
      <Switch label="Order updates by email" defaultChecked />
    </div>,
  );
  const textUpdates = screen.getByRole("switch", {
    name: "Delivery updates by text",
  });
  const emailUpdates = screen.getByRole("switch", {
    name: "Order updates by email",
  });

  await nextFrame();
  expect(thumbOf(emailUpdates.element()).getAnimations()).toEqual([]);
  await userEvent.tab();
  await userEvent.keyboard(" ");
  await nextFrame();
  await nextFrame();

  expect(thumbOf(textUpdates.element()).getAnimations()).toEqual([]);
});

test("every state of the switch passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid gap-4 bg-stone-ground p-6">
      <Switch label="Delivery updates by text" help="We send one text a day" />
      <Switch label="Order updates by email" defaultChecked />
      <Switch label="Marketing emails" disabled />
      <Switch label="Saved cards" disabled defaultChecked />
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/switch.json",
  );
});
