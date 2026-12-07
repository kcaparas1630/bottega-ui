import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Button } from "../../button";
import { Checkbox, CheckboxGroup } from "../../checkbox";
import { Popover, PopoverClose } from "../index";

const states = [
  {
    name: "sharing from a button",
    width: 640,
    trigger: "Share",
    content: (
      <Popover
        trigger={<Button variant="primary">Share</Button>}
        title="Share this order"
      >
        <p className="text-[15px] text-timetable-grey">
          Anyone with the link can see it.
        </p>
        <div className="flex gap-2">
          <Button>Copy link</Button>
          <Button variant="primary">Send</Button>
        </div>
      </Popover>
    ),
    place: "justify-start",
  },
  {
    name: "an account menu with an arrow from an avatar at the end",
    width: 640,
    trigger: "Account",
    content: (
      <Popover
        trigger={
          <button
            type="button"
            aria-label="Account"
            className="grid size-11 place-items-center rounded-full border-2 border-sign-ink bg-line-yellow font-house font-extrabold"
          >
            AM
          </button>
        }
        label="Account"
        arrow
      >
        <p className="font-bold">Alex Moreno</p>
        <a className="underline" href="#account">
          Account settings
        </a>
        <a className="underline" href="#sign-out">
          Sign out
        </a>
      </Popover>
    ),
    place: "justify-end",
  },
  {
    name: "a filter from a chip",
    width: 640,
    trigger: "Status",
    content: (
      <Popover trigger={<Button>Status</Button>} title="Status">
        <CheckboxGroup legend="Show orders that are" defaultValue={["paid"]}>
          <Checkbox value="paid" label="Paid" />
          <Checkbox value="refunded" label="Refunded" />
        </CheckboxGroup>
        <div className="flex gap-2">
          <PopoverClose render={<Button>Cancel</Button>} />
          <Button variant="primary">Apply</Button>
        </div>
      </Popover>
    ),
    place: "justify-start",
  },
  {
    name: "sharing on a phone",
    width: 360,
    trigger: "Share",
    content: (
      <Popover
        trigger={<Button variant="primary">Share</Button>}
        title="Share this order"
      >
        <p className="text-[15px] text-timetable-grey">
          Anyone with the link can see it.
        </p>
        <div className="flex gap-2">
          <Button>Copy link</Button>
          <Button variant="primary">Send</Button>
        </div>
      </Popover>
    ),
    place: "justify-center",
  },
] as const;

for (const state of states) {
  test(`a popover looks as designed when ${state.name}`, async () => {
    await page.viewport(state.width, 480);
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });

    const screen = await render(
      <main className={`flex p-6 font-house ${state.place}`}>
        {state.content}
      </main>,
    );

    await screen.getByRole("button", { name: state.trigger }).click();
    await expect
      .element(screen.getByRole("dialog"))
      .not.toHaveAttribute("data-starting-style");
    await userEvent.hover(document.body, { position: { x: 1, y: 470 } });

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `popover-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
