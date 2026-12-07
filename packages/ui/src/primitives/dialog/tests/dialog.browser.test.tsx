import { themeVariables } from "bottega-ui/tokens";
import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button } from "../../button";
import { Field, TextInput } from "../../field";
import { Dialog, DialogClose } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(414, 896);
});

function RenameAddress() {
  return (
    <Dialog
      trigger={<Button>Rename</Button>}
      title="Rename this address"
      description="The name shows at checkout."
      actions={
        <>
          <DialogClose render={<Button>Cancel</Button>} />
          <Button variant="primary">Save name</Button>
        </>
      }
    >
      <Field label="Name">
        <TextInput defaultValue="Home" />
      </Field>
    </Dialog>
  );
}

function AboutDelivery() {
  return (
    <Dialog trigger={<Button>Delivery</Button>} title="Delivery">
      <p>Orders placed before noon leave the same day.</p>
    </Dialog>
  );
}

test(
  "a dialog opens from its trigger, named by its title and described by its description, with focus on its first field",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<RenameAddress />);

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    const dialog = screen.getByRole("dialog", { name: "Rename this address" });

    await expect.element(dialog).toBeVisible();
    await expect
      .element(dialog)
      .toHaveAccessibleDescription("The name shows at checkout.");
    await expect
      .element(dialog.getByRole("textbox", { name: "Name" }))
      .toHaveFocus();
  },
);

test("a dialog with nothing to fill in puts focus on its close button", async () => {
  const screen = await render(<AboutDelivery />);

  await screen.getByRole("button", { name: "Delivery" }).click();

  await expect
    .element(screen.getByRole("button", { name: "Close" }))
    .toHaveFocus();
});

test(
  "Escape closes a dialog and returns focus to its trigger",
  { meta: { criteria: ["2.1.1", "2.1.2", "2.4.3"] } },
  async () => {
    const screen = await render(<RenameAddress />);

    await screen.getByRole("button", { name: "Rename" }).click();
    await expect.element(screen.getByRole("dialog")).toBeVisible();
    await userEvent.keyboard("{Escape}");

    await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("button", { name: "Rename" }))
      .toHaveFocus();
  },
);

for (const name of ["Close", "Cancel"]) {
  test(`the ${name} button closes a dialog and returns focus to its trigger`, async () => {
    const screen = await render(<RenameAddress />);

    await screen.getByRole("button", { name: "Rename" }).click();
    await screen.getByRole("button", { name, exact: true }).click();

    await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
    await expect
      .element(screen.getByRole("button", { name: "Rename" }))
      .toHaveFocus();
  });
}

test("pressing outside a dialog closes it and returns focus to its trigger", async () => {
  const screen = await render(<RenameAddress />);

  await screen.getByRole("button", { name: "Rename" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });

  await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Rename" }))
    .toHaveFocus();
});

test(
  "Tab keeps focus inside an open dialog",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(<RenameAddress />);

    await screen.getByRole("button", { name: "Rename" }).click();

    const dialog = screen.getByRole("dialog").element();

    for (let press = 0; press < 6; press += 1) {
      await userEvent.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  },
);

test("a dialog sits in the middle of the screen", async () => {
  await page.viewport(1024, 768);
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<RenameAddress />);

  await screen.getByRole("button", { name: "Rename" }).click();

  const box = screen.getByRole("dialog").element().getBoundingClientRect();

  expect(Math.round(box.left)).toBe(Math.round(window.innerWidth - box.right));
  expect(Math.abs(box.top - (window.innerHeight - box.bottom))).toBeLessThan(2);
});

test("on a phone a dialog's actions stack full width, the main action on top", async () => {
  await page.viewport(390, 844);
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<RenameAddress />);

  await screen.getByRole("button", { name: "Rename" }).click();

  const save = screen
    .getByRole("button", { name: "Save name" })
    .element()
    .getBoundingClientRect();
  const cancel = screen
    .getByRole("button", { name: "Cancel" })
    .element()
    .getBoundingClientRect();

  expect(save.bottom).toBeLessThanOrEqual(cancel.top);
  expect(Math.round(save.width)).toBe(Math.round(cancel.width));
});

test("with reduced motion a dialog and the dim behind it appear without moving", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<RenameAddress />);

  await screen.getByRole("button", { name: "Rename" }).click();

  const dim = document.querySelector("[data-dialog-dim]");

  expect(
    getComputedStyle(screen.getByRole("dialog").element()).transitionProperty,
  ).toBe("none");
  expect(dim && getComputedStyle(dim).transitionProperty).toBe("none");
});

function dimColour() {
  const dim = document.querySelector("[data-dialog-dim]");

  if (dim === null) {
    throw new Error("The open dialog has no dim behind it.");
  }

  return getComputedStyle(dim).backgroundColor;
}

test("a host that sets only the dim changes the layer behind an open dialog and nothing else", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<RenameAddress />);

  await screen.getByRole("button", { name: "Rename" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();

  const dialog = screen.getByRole("dialog").element();
  const dimAtRest = dimColour();
  const wordsAtRest = getComputedStyle(dialog).color;
  const borderAtRest = getComputedStyle(dialog).borderTopColor;

  setTokenOnRoot("--color-dim", "rgb(0, 0, 0)");

  expect(dimColour()).not.toBe(dimAtRest);
  expect(dimColour()).toMatch(/^oklab\(0 0 0 \/ /);
  expect(getComputedStyle(dialog).color).toBe(wordsAtRest);
  expect(getComputedStyle(dialog).borderTopColor).toBe(borderAtRest);
});

test("a host that sets only Sign Ink still changes the dim behind an open dialog", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<RenameAddress />);

  await screen.getByRole("button", { name: "Rename" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  setTokenOnRoot("--color-sign-ink", "rgb(0, 0, 0)");

  expect(dimColour()).toMatch(/^oklab\(0 0 0 \/ /);
});

test("a dialog speaks the language it is given", async () => {
  const screen = await render(
    <Dialog
      trigger={<Button>Entrega</Button>}
      title="Entrega"
      closeName="Cerrar"
      defaultOpen
    >
      <p>Los pedidos salen el mismo día.</p>
    </Dialog>,
  );

  await expect
    .element(screen.getByRole("button", { name: "Cerrar" }))
    .toBeVisible();
});

test("an open dialog passes an accessibility scan", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");
  const screen = await render(<RenameAddress />);

  await screen.getByRole("button", { name: "Rename" }).click();
  await expect
    .element(screen.getByRole("dialog"))
    .not.toHaveAttribute("data-starting-style");

  const results = await axe.run(document.body);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/dialog.json",
  );
});

function setThemeOnRoot(theme: unknown) {
  const result = themeVariables(theme);

  if (!result.accepted) {
    throw new Error("The Theme was refused.");
  }

  for (const [token, value] of Object.entries(result.variables)) {
    setTokenOnRoot(token, value);
  }
}

function RenameAddressBesideAField() {
  return (
    <>
      <Field label="Postcode">
        <TextInput />
      </Field>
      <Dialog
        trigger={<Button variant="primary">Rename</Button>}
        title="Rename this address"
      >
        <p>The name shows at checkout.</p>
      </Dialog>
    </>
  );
}

test("a dark Theme set on the root reaches a button, a field and an open dialog, which is drawn outside the page", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<RenameAddressBesideAField />);

  setThemeOnRoot({
    text: { colour: "#f2f2ee" },
    background: { page: "#101214", panel: "#1b1e21" },
    border: { colour: "#8899aa", radius: 8 },
    colours: { primary: "#1d4ed8" },
  });

  const button = screen.getByRole("button", { name: "Rename" });
  const input = screen.getByRole("textbox", { name: "Postcode" }).element();

  await expect
    .poll(() => getComputedStyle(button.element()).backgroundColor)
    .toBe("rgb(29, 78, 216)");
  expect(getComputedStyle(button.element()).color).toBe("rgb(242, 242, 238)");
  expect(getComputedStyle(button.element()).borderTopColor).toBe(
    "rgb(136, 153, 170)",
  );
  expect(getComputedStyle(button.element()).borderTopLeftRadius).toBe("8px");
  expect(getComputedStyle(input).backgroundColor).toBe("rgb(27, 30, 33)");
  expect(getComputedStyle(input).color).toBe("rgb(242, 242, 238)");

  await button.click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();

  const dialog = getComputedStyle(screen.getByRole("dialog").element());
  const dim = document.querySelector("[data-dialog-dim]");

  expect(dialog.backgroundColor).toBe("rgb(27, 30, 33)");
  expect(dialog.color).toBe("rgb(242, 242, 238)");
  expect(dialog.borderTopColor).toBe("rgb(136, 153, 170)");
  expect(dialog.borderTopLeftRadius).toBe("12px");
  expect(dim && getComputedStyle(dim).backgroundColor).toMatch(/^oklab\(0\.1/);
});

test("a Theme with motion off set on the root makes a dialog open with no transition", async () => {
  const screen = await render(<RenameAddressBesideAField />);

  setThemeOnRoot({ motion: "off" });
  await screen.getByRole("button", { name: "Rename" }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();

  expect(
    getComputedStyle(screen.getByRole("dialog").element()).transitionDuration,
  ).toMatch(/^0s(, 0s)*$/);
});
