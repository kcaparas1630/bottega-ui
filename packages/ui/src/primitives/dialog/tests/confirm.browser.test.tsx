import { afterEach, expect, test, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button } from "../../button";
import { Confirm } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(414, 896);
});

function DeleteAddress({ onConfirm }: { onConfirm?: () => void }) {
  return (
    <Confirm
      trigger={<Button>Delete</Button>}
      title="Delete this address?"
      description="12 Calle Mayor, Madrid goes from your address book."
      cancel={<Button>Cancel</Button>}
      confirm={
        <Button variant="destructive" onClick={onConfirm}>
          Delete address
        </Button>
      }
    />
  );
}

test(
  "a confirm opens from its trigger as an alert dialog named by its question, with focus on Cancel",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<DeleteAddress />);

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    const confirm = screen.getByRole("alertdialog", {
      name: "Delete this address?",
    });

    await expect.element(confirm).toBeVisible();
    await expect
      .element(confirm)
      .toHaveAccessibleDescription(
        "12 Calle Mayor, Madrid goes from your address book.",
      );
    await expect
      .element(confirm.getByRole("button", { name: "Cancel" }))
      .toHaveFocus();
  },
);

test("the destructive action runs, closes the confirm and returns focus to its trigger", async () => {
  const confirmed = vi.fn();
  const screen = await render(<DeleteAddress onConfirm={confirmed} />);

  await screen.getByRole("button", { name: "Delete" }).click();
  await screen.getByRole("button", { name: "Delete address" }).click();

  expect(confirmed).toHaveBeenCalledOnce();
  await expect.element(screen.getByRole("alertdialog")).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Delete" }))
    .toHaveFocus();
});

test(
  "Escape and Cancel each say no without running the action",
  { meta: { criteria: ["2.1.1", "2.1.2"] } },
  async () => {
    const confirmed = vi.fn();
    const screen = await render(<DeleteAddress onConfirm={confirmed} />);
    const trigger = screen.getByRole("button", { name: "Delete" });

    await trigger.click();
    await userEvent.keyboard("{Escape}");
    await expect
      .element(screen.getByRole("alertdialog"))
      .not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();

    await trigger.click();
    await screen.getByRole("button", { name: "Cancel" }).click();
    await expect
      .element(screen.getByRole("alertdialog"))
      .not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    expect(confirmed).not.toHaveBeenCalled();
  },
);

test("pressing outside a confirm leaves it open", async () => {
  const screen = await render(<DeleteAddress />);

  await screen.getByRole("button", { name: "Delete" }).click();
  await expect.element(screen.getByRole("alertdialog")).toBeVisible();
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });

  await expect.element(screen.getByRole("alertdialog")).toBeVisible();
});

test(
  "Tab keeps focus inside an open confirm",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(<DeleteAddress />);

    await screen.getByRole("button", { name: "Delete" }).click();

    const confirm = screen.getByRole("alertdialog").element();

    for (let press = 0; press < 4; press += 1) {
      await userEvent.tab();
      expect(confirm.contains(document.activeElement)).toBe(true);
    }
  },
);

test("with reduced motion a confirm and the dim behind it appear without moving", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<DeleteAddress />);

  await screen.getByRole("button", { name: "Delete" }).click();

  const dim = document.querySelector("[data-dialog-dim]");

  expect(
    getComputedStyle(screen.getByRole("alertdialog").element())
      .transitionProperty,
  ).toBe("none");
  expect(dim && getComputedStyle(dim).transitionProperty).toBe("none");
});

test("an open confirm passes an accessibility scan", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");
  const screen = await render(<DeleteAddress />);

  await screen.getByRole("button", { name: "Delete" }).click();
  await expect
    .element(screen.getByRole("alertdialog"))
    .not.toHaveAttribute("data-starting-style");

  const results = await axe.run(document.body);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/confirm.json",
  );
});
