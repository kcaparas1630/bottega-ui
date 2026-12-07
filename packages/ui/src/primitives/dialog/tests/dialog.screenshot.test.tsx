import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Button } from "../../button";
import { Field, TextInput } from "../../field";
import { Confirm, Dialog, DialogClose } from "../index";

function rename(title: string) {
  return (
    <Dialog
      trigger={<Button>Rename</Button>}
      title={title}
      description="The name shows at checkout."
      defaultOpen
      actions={
        <>
          <DialogClose render={<Button>Cancel</Button>} />
          <Button variant="primary" forward>
            Save name
          </Button>
        </>
      }
    >
      <Field label="Name">
        <TextInput defaultValue="Home" />
      </Field>
    </Dialog>
  );
}

const deleteAddress = (
  <Confirm
    trigger={<Button>Delete</Button>}
    title="Delete this address?"
    description="12 Calle Mayor, Madrid goes from your address book. Orders already placed still arrive."
    defaultOpen
    cancel={<Button>Cancel</Button>}
    confirm={<Button variant="destructive">Delete address</Button>}
  />
);

const deleteEveryAddress = (
  <Confirm
    trigger={<Button>Delete all</Button>}
    title="Delete every address in your address book?"
    description="12 Calle Mayor in Madrid, 4 Rua Augusta in Lisbon and 9 Via Roma in Turin go from your address book. Orders already placed still arrive at the address they were sent to."
    defaultOpen
    cancel={<Button>Keep my addresses</Button>}
    confirm={<Button variant="destructive">Delete all three addresses</Button>}
  />
);

const phone = { width: 390, height: 640 };
const wide = { width: 900, height: 560 };

const states: {
  name: string;
  screen: { width: number; height: number };
  dialog: ReactElement;
  then?: "hover close" | "hover destructive" | "press close" | "tab";
}[] = [
  {
    name: "open on a phone",
    screen: phone,
    dialog: rename("Rename this address"),
  },
  {
    name: "open on a wide screen",
    screen: wide,
    dialog: rename("Rename this address"),
  },
  {
    name: "open on a phone with a long title",
    screen: phone,
    dialog: rename("Rename the address we deliver your weekday orders to"),
  },
  {
    name: "its close button hovered on a wide screen",
    screen: wide,
    dialog: rename("Rename this address"),
    then: "hover close",
  },
  {
    name: "its close button pressed from the keyboard on a wide screen",
    screen: wide,
    dialog: rename("Rename this address"),
    then: "press close",
  },
  { name: "confirming on a phone", screen: phone, dialog: deleteAddress },
  {
    name: "confirming on a phone with a long question and labels",
    screen: phone,
    dialog: deleteEveryAddress,
  },
  {
    name: "confirming on a wide screen with focus on its destructive action",
    screen: wide,
    dialog: deleteAddress,
    then: "tab",
  },
  {
    name: "confirming with its destructive action hovered on a wide screen",
    screen: wide,
    dialog: deleteAddress,
    then: "hover destructive",
  },
  {
    name: "confirming on a wide screen with focus on Cancel",
    screen: wide,
    dialog: deleteAddress,
  },
];

for (const state of states) {
  test(`a dialog looks as designed when ${state.name}`, async () => {
    await page.viewport(state.screen.width, state.screen.height);
    await commands.emulateMotionPreference("reduce");
    await userEvent.hover(page.elementLocator(document.body), {
      position: { x: 1, y: 1 },
    });

    const screen = await render(<div className="p-4">{state.dialog}</div>);

    await expect
      .poll(() => document.querySelector("[role$='dialog']"))
      .not.toBeNull();
    await expect
      .poll(() => document.querySelector("[data-starting-style]"))
      .toBeNull();

    if (state.then === "hover close") {
      await userEvent.hover(screen.getByRole("button", { name: "Close" }));
    }

    if (state.then === "press close") {
      await expect
        .element(screen.getByRole("textbox", { name: "Name" }))
        .toHaveFocus();
      await userEvent.tab({ shift: true });
      await userEvent.keyboard("[Space>]");
    }

    if (state.then === "tab") {
      await expect
        .element(screen.getByRole("button", { name: "Cancel" }))
        .toHaveFocus();
      await userEvent.tab();
    }

    if (state.then === "hover destructive") {
      await userEvent.hover(
        screen.getByRole("button", { name: "Delete address" }),
      );
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `dialog-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
