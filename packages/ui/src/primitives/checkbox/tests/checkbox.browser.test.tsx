import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Checkbox, CheckboxGroup } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

test("a host that sets only the ink edge changes a checked box's fill and leaves its label's words alone", async () => {
  const screen = await render(
    <Checkbox label="Leave with a neighbour" defaultChecked />,
  );
  const box = screen
    .getByRole("checkbox", { name: "Leave with a neighbour" })
    .element();
  const words = screen.getByText("Leave with a neighbour").element();
  const wordsAtRest = getComputedStyle(words).color;

  setTokenOnRoot("--color-ink-edge", "rgb(0, 0, 255)");

  await expect
    .poll(() => getComputedStyle(box).backgroundColor)
    .toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(words).color).toBe(wordsAtRest);
});

test("a host that sets only the words on the ink edge changes a checked box's mark and nothing else", async () => {
  const screen = await render(
    <Checkbox label="Leave with a neighbour" defaultChecked />,
  );
  const box = screen
    .getByRole("checkbox", { name: "Leave with a neighbour" })
    .element();
  const words = screen.getByText("Leave with a neighbour").element();
  const fillAtRest = getComputedStyle(box).backgroundColor;
  const wordsAtRest = getComputedStyle(words).color;

  setTokenOnRoot("--color-on-ink-edge", "rgb(0, 0, 255)");

  await expect.poll(() => getComputedStyle(box).color).toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(box).backgroundColor).toBe(fillAtRest);
  expect(getComputedStyle(words).color).toBe(wordsAtRest);
});

test(
  "a checkbox is named by its label and checked and unchecked with Space",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const screen = await render(<Checkbox label="Leave with a neighbour" />);
    const checkbox = screen.getByRole("checkbox", {
      name: "Leave with a neighbour",
    });

    await userEvent.tab();
    await expect.element(checkbox).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect.element(checkbox).toBeChecked();
    await userEvent.keyboard(" ");
    await expect.element(checkbox).not.toBeChecked();
  },
);

test("pressing a checkbox's label checks it", async () => {
  const screen = await render(<Checkbox label="Leave with a neighbour" />);

  await screen.getByText("Leave with a neighbour").click();

  await expect
    .element(screen.getByRole("checkbox", { name: "Leave with a neighbour" }))
    .toBeChecked();
});

test("a checkbox is described by its help and, when it has an error, is invalid and described by the error too", async () => {
  const screen = await render(
    <Checkbox
      label="I accept the delivery terms"
      help="Read them on the next page"
      error="Accept the terms to place the order"
    />,
  );
  const checkbox = screen.getByRole("checkbox", {
    name: "I accept the delivery terms",
  });

  await expect.element(checkbox).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(checkbox)
    .toHaveAccessibleDescription(
      /Read them on the next page.*Accept the terms to place the order/,
    );
});

test("a disabled checkbox is skipped by Tab and cannot be checked", async () => {
  const screen = await render(
    <>
      <Checkbox label="Gift wrap" disabled />
      <button type="button">Continue</button>
    </>,
  );

  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Continue" }))
    .toHaveFocus();
  await screen.getByText("Gift wrap").click({ force: true });
  await expect
    .element(screen.getByRole("checkbox", { name: "Gift wrap" }))
    .not.toBeChecked();
});

test("a mixed checkbox tells assistive technology it is partly chosen", async () => {
  const screen = await render(<Checkbox label="Every weekday" mixed />);

  await expect
    .element(screen.getByRole("checkbox", { name: "Every weekday" }))
    .toHaveAttribute("aria-checked", "mixed");
});

test("a checked checkbox sends its name and value with its form", async () => {
  const screen = await render(
    <form data-testid="form">
      <Checkbox label="Gift wrap" name="extras" value="gift-wrap" />
    </form>,
  );

  await screen.getByText("Gift wrap").click();

  const form = screen.getByTestId("form").element();

  expect(
    form instanceof HTMLFormElement ? new FormData(form).getAll("extras") : [],
  ).toEqual(["gift-wrap"]);
});

function markOf(checkbox: Element) {
  return checkbox.querySelector("svg");
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

test("checking a checkbox settles its done mark in", async () => {
  const screen = await render(<Checkbox label="Gift wrap" />);
  const checkbox = screen.getByRole("checkbox", { name: "Gift wrap" });

  await checkbox.click();
  await nextFrame();
  await nextFrame();

  expect(
    checkbox.element().getAnimations({ subtree: true }).length,
  ).toBeGreaterThan(0);
  expect(markOf(checkbox.element())).not.toBeNull();
});

test("a checkbox that starts checked shows its done mark at once, without motion", async () => {
  const screen = await render(
    <div className="pointer-events-none">
      <Checkbox label="Gift wrap" defaultChecked />
    </div>,
  );
  const checkbox = screen.getByRole("checkbox", { name: "Gift wrap" });

  await nextFrame();

  expect(markOf(checkbox.element())).not.toBeNull();
  expect(checkbox.element().getAnimations({ subtree: true })).toEqual([]);
});

test("checking a checkbox with reduced motion shows the done mark at once", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Checkbox label="Gift wrap" />);
  const checkbox = screen.getByRole("checkbox", { name: "Gift wrap" });

  await checkbox.click();
  await nextFrame();
  await nextFrame();

  expect(markOf(checkbox.element())).not.toBeNull();
  expect(checkbox.element().getAnimations({ subtree: true })).toEqual([]);
});

const weekdays = ["monday", "tuesday", "wednesday"];

function DeliveryDays({
  onChoose,
}: {
  onChoose?: ((days: string[]) => void) | undefined;
}) {
  return (
    <CheckboxGroup
      legend="Delivery days"
      help="We deliver between 9 and 6"
      allValues={weekdays}
      onValueChange={onChoose}
    >
      <Checkbox selectsAll label="Every weekday" />
      <Checkbox value="monday" label="Monday" />
      <Checkbox value="tuesday" label="Tuesday" />
      <Checkbox value="wednesday" label="Wednesday" />
    </CheckboxGroup>
  );
}

test("a checkbox group is named by its legend and described by its help", async () => {
  const screen = await render(<DeliveryDays />);

  await expect
    .element(screen.getByRole("group", { name: "Delivery days" }))
    .toHaveAccessibleDescription("We deliver between 9 and 6");
});

test(
  "checking checkboxes in a group reports the chosen values, and Tab moves through each checkbox",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const chosen: string[][] = [];
    const screen = await render(
      <DeliveryDays onChoose={(days) => chosen.push(days)} />,
    );

    await userEvent.tab();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("checkbox", { name: "Monday" }))
      .toHaveFocus();
    await userEvent.keyboard(" ");
    await userEvent.tab();
    await userEvent.keyboard(" ");

    expect(chosen.at(-1)).toEqual(["monday", "tuesday"]);
  },
);

test("the checkbox that selects all is mixed when some are checked, checked when all are, and checks or unchecks every option", async () => {
  const screen = await render(<DeliveryDays />);
  const everyWeekday = screen.getByRole("checkbox", { name: "Every weekday" });

  await screen.getByText("Monday").click();
  await expect.element(everyWeekday).toHaveAttribute("aria-checked", "mixed");

  await everyWeekday.click();
  await expect.element(everyWeekday).toBeChecked();
  for (const day of ["Monday", "Tuesday", "Wednesday"]) {
    await expect
      .element(screen.getByRole("checkbox", { name: day }))
      .toBeChecked();
  }

  await everyWeekday.click();
  await expect
    .element(screen.getByRole("checkbox", { name: "Tuesday" }))
    .not.toBeChecked();
});

test("a checkbox group with an error is described by it", async () => {
  const screen = await render(
    <CheckboxGroup legend="Delivery days" error="Choose at least one day">
      <Checkbox value="monday" label="Monday" />
    </CheckboxGroup>,
  );

  await expect
    .element(screen.getByRole("group", { name: "Delivery days" }))
    .toHaveAccessibleDescription(/Choose at least one day/);
});

test("every state of the checkbox and its group passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid gap-6 bg-stone-ground p-6">
      <Checkbox label="Gift wrap" help="Brown paper and string" />
      <Checkbox label="Leave with a neighbour" defaultChecked />
      <Checkbox label="Every weekday" mixed />
      <Checkbox
        label="I accept the delivery terms"
        error="Accept the terms to place the order"
      />
      <Checkbox label="Signature on delivery" disabled defaultChecked />
      <DeliveryDays />
      <CheckboxGroup legend="Collection days" error="Choose at least one day">
        <Checkbox value="friday" label="Friday" />
      </CheckboxGroup>
      <CheckboxGroup legend="Return days" disabled>
        <Checkbox value="saturday" label="Saturday" />
      </CheckboxGroup>
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/checkbox.json",
  );
});

test("a disabled checkbox group disables every checkbox in it and draws their labels as disabled", async () => {
  const screen = await render(
    <>
      <CheckboxGroup legend="Delivery days" disabled>
        <Checkbox value="monday" label="Monday" />
      </CheckboxGroup>
      <Checkbox label="Tuesday" disabled />
    </>,
  );

  await expect
    .element(screen.getByRole("checkbox", { name: "Monday" }))
    .toBeDisabled();
  expect(getComputedStyle(screen.getByText("Monday").element()).color).toBe(
    getComputedStyle(screen.getByText("Tuesday").element()).color,
  );
});

test("a checkbox group with an error marks each of its checkboxes invalid", async () => {
  const screen = await render(
    <CheckboxGroup legend="Delivery days" error="Choose at least one day">
      <Checkbox value="monday" label="Monday" />
      <Checkbox value="tuesday" label="Tuesday" />
    </CheckboxGroup>,
  );

  for (const day of ["Monday", "Tuesday"]) {
    await expect
      .element(screen.getByRole("checkbox", { name: day }))
      .toHaveAttribute("aria-invalid", "true");
  }
});

function ControlledDeliveryDays() {
  const [days, setDays] = useState<string[]>(["tuesday"]);

  return (
    <>
      <CheckboxGroup
        legend="Delivery days"
        allValues={weekdays}
        value={days}
        onValueChange={setDays}
      >
        <Checkbox selectsAll label="Every weekday" />
        <Checkbox value="monday" label="Monday" />
        <Checkbox value="tuesday" label="Tuesday" />
        <Checkbox value="wednesday" label="Wednesday" />
      </CheckboxGroup>
      <output>{days.join(", ")}</output>
    </>
  );
}

test(
  "a group whose host holds the chosen values follows them, and Space on the checkbox that selects all checks every option",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const screen = await render(<ControlledDeliveryDays />);
    const everyWeekday = screen.getByRole("checkbox", {
      name: "Every weekday",
    });

    await expect.element(everyWeekday).toHaveAttribute("aria-checked", "mixed");
    await userEvent.tab();
    await userEvent.keyboard(" ");

    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("monday, tuesday, wednesday");
    await expect.element(everyWeekday).toBeChecked();
  },
);
