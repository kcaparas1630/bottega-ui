import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button } from "../../button";
import { Checkbox, CheckboxGroup } from "../../checkbox";
import { Popover, PopoverClose } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(1280, 800);
});

function Share({ onShareClick }: { onShareClick?: () => void }) {
  return (
    <main className="p-10">
      <Popover
        trigger={
          <Button className="share-trigger" onClick={onShareClick}>
            Share
          </Button>
        }
        title="Share this order"
      >
        <p>Anyone with the link can see it.</p>
        <Button>Copy link</Button>
        <Button variant="primary">Send</Button>
      </Popover>
    </main>
  );
}

function Account() {
  return (
    <main className="flex justify-end p-10">
      <Popover
        trigger={
          <button
            type="button"
            aria-label="Account"
            className="size-11 rounded-full"
          >
            AM
          </button>
        }
        label="Account"
        arrow
      >
        <a href="#account">Account settings</a>
        <a href="#sign-out">Sign out</a>
      </Popover>
    </main>
  );
}

test(
  "a popover opens from any button it is given, from the keyboard, and keeps that button's own click and class",
  { meta: { criteria: ["2.1.1", "4.1.2"] } },
  async () => {
    let shareClicks = 0;
    const screen = await render(
      <Share
        onShareClick={() => {
          shareClicks += 1;
        }}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Share" });

    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");
    await expect.element(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await expect.element(trigger).toHaveClass("share-trigger");

    await userEvent.tab();
    await userEvent.keyboard(" ");

    await expect
      .element(screen.getByRole("dialog", { name: "Share this order" }))
      .toBeVisible();
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
    expect(shareClicks).toBe(1);
  },
);

test(
  "a popover puts focus on its first control and keeps its controls reachable with Tab",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<Share />);

    await screen.getByRole("button", { name: "Share" }).click();

    const popover = screen.getByRole("dialog", { name: "Share this order" });

    await expect
      .element(popover.getByRole("button", { name: "Copy link" }))
      .toHaveFocus();

    await userEvent.tab();

    await expect
      .element(popover.getByRole("button", { name: "Send" }))
      .toHaveFocus();
    await expect.element(popover).toBeVisible();
  },
);

test(
  "a popover with no title is named by its label and has no close button",
  { meta: { criteria: ["4.1.2"] } },
  async () => {
    const screen = await render(<Account />);

    await screen.getByRole("button", { name: "Account" }).click();

    const popover = screen.getByRole("dialog", { name: "Account" });

    await expect.element(popover).toBeVisible();
    await expect
      .element(popover.getByRole("button", { name: "Close" }))
      .not.toBeInTheDocument();
  },
);

test("a cancel button made with PopoverClose closes the popover and returns focus to its trigger", async () => {
  const screen = await render(
    <Popover trigger={<Button>Status</Button>} title="Status">
      <PopoverClose render={<Button>Cancel</Button>} />
      <Button variant="primary">Apply</Button>
    </Popover>,
  );
  const trigger = screen.getByRole("button", { name: "Status" });

  await trigger.click();
  await screen.getByRole("button", { name: "Cancel" }).click();

  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

test("a popover with nothing to press puts focus on the popover itself", async () => {
  const screen = await render(
    <Popover trigger={<Button>Delivery</Button>} title="Delivery">
      <p>Orders before 14:00 leave the same day.</p>
    </Popover>,
  );

  await screen.getByRole("button", { name: "Delivery" }).click();

  await expect
    .element(screen.getByRole("dialog", { name: "Delivery" }))
    .toHaveFocus();
});

test(
  "Escape closes a popover and returns focus to its trigger",
  { meta: { criteria: ["2.1.1", "2.1.2", "2.4.3"] } },
  async () => {
    const screen = await render(<Share />);
    const trigger = screen.getByRole("button", { name: "Share" });

    await trigger.click();
    await userEvent.keyboard("{Escape}");

    await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  },
);

test("pressing the trigger again or clicking outside closes a popover", async () => {
  const screen = await render(<Share />);
  const trigger = screen.getByRole("button", { name: "Share" });

  await trigger.click();
  await trigger.click();
  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();

  await trigger.click();
  await userEvent.click(document.body, { position: { x: 1200, y: 700 } });
  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
});

test("a popover from a trigger at the end of the page lines up its end corner with it", async () => {
  const screen = await render(<Account />);
  const trigger = screen.getByRole("button", { name: "Account" });

  await trigger.click();

  const popover = screen.getByRole("dialog", { name: "Account" });

  await expect.element(popover).not.toHaveAttribute("data-starting-style");

  const arrow = popover.element().querySelector("[data-popover-arrow]");
  const triggerBox = trigger.element().getBoundingClientRect();
  const panel = popover.element().getBoundingClientRect();

  if (arrow === null) {
    throw new Error("The popover has no arrow.");
  }

  const arrowBox = arrow.getBoundingClientRect();
  const arrowCentre = arrowBox.left + arrowBox.width / 2;

  expect(
    Math.abs(arrowCentre - (triggerBox.left + triggerBox.width / 2)),
  ).toBeLessThanOrEqual(1);
  expect(Math.abs(panel.right - arrowCentre - 22)).toBeLessThanOrEqual(2);
});

test("a popover without an arrow lines up its start edge with its trigger's, 8px below", async () => {
  const screen = await render(<Share />);
  const trigger = screen.getByRole("button", { name: "Share" });

  await trigger.click();

  const popover = screen.getByRole("dialog", { name: "Share this order" });

  await expect.element(popover).not.toHaveAttribute("data-starting-style");

  const triggerBox = trigger.element().getBoundingClientRect();
  const panel = popover.element().getBoundingClientRect();

  expect(popover.element().querySelector("[data-popover-arrow]")).toBeNull();
  expect(Math.abs(panel.left - triggerBox.left)).toBeLessThanOrEqual(1);
  expect(Math.round(panel.top - triggerBox.bottom)).toBe(8);
});

test("an open popover holding a form passes an accessibility scan", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");
  const screen = await render(
    <main className="p-10">
      <Popover trigger={<Button>Status</Button>} title="Status">
        <CheckboxGroup legend="Status" defaultValue={["paid"]}>
          <Checkbox value="paid" label="Paid" />
          <Checkbox value="refunded" label="Refunded" />
        </CheckboxGroup>
        <Button variant="primary">Apply</Button>
      </Popover>
    </main>,
  );

  await screen.getByRole("button", { name: "Status" }).click();
  await expect
    .element(screen.getByRole("dialog"))
    .not.toHaveAttribute("data-starting-style");

  const results = await axe.run(document.body);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/popover.json",
  );
});
