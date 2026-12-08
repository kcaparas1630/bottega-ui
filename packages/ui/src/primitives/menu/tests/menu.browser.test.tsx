import { afterEach, expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button } from "../../button";
import { Menu, MenuGroup, MenuItem, MenuSeparator } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(1280, 800);
});

function OrderActions({ chosen = [] }: { chosen?: string[] }) {
  const choose = (action: string) => () => {
    chosen.push(action);
  };

  return (
    <main className="p-10">
      <Menu trigger={<Button>Order #2041</Button>} label="Order actions">
        <MenuItem onSelect={choose("edit")}>Edit address</MenuItem>
        <MenuItem onSelect={choose("duplicate")}>Duplicate order</MenuItem>
        <MenuItem disabled onSelect={choose("pdf")}>
          Export as PDF
        </MenuItem>
        <MenuSeparator />
        <MenuItem destructive onSelect={choose("cancel")}>
          Cancel order
        </MenuItem>
      </Menu>
    </main>
  );
}

function highlighted() {
  return document.querySelector("[role='menuitem'][data-highlighted]")
    ?.textContent;
}

test("a host that sets only the words on the ink edge changes the highlighted row's words and nothing else", async () => {
  const screen = await render(<OrderActions />);

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await expect.poll(highlighted).toBe("Edit address");

  const row = screen.getByRole("menuitem", { name: "Edit address" }).element();
  const other = screen
    .getByRole("menuitem", { name: "Duplicate order" })
    .element();
  const fillAtRest = getComputedStyle(row).backgroundColor;
  const otherWordsAtRest = getComputedStyle(other).color;

  setTokenOnRoot("--color-on-ink-edge", "rgb(0, 0, 255)");

  await expect.poll(() => getComputedStyle(row).color).toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(row).backgroundColor).toBe(fillAtRest);
  expect(getComputedStyle(other).color).toBe(otherWordsAtRest);
});

test(
  "a menu opens from its button with the first row highlighted, and from the up arrow with the last",
  { meta: { criteria: ["2.1.1", "4.1.2"] } },
  async () => {
    const screen = await render(<OrderActions />);
    const trigger = screen.getByRole("button", { name: "Order #2041" });

    await expect.element(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    await expect
      .element(screen.getByRole("menu", { name: "Order actions" }))
      .toBeVisible();
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true");
    await expect.poll(highlighted).toBe("Edit address");

    await userEvent.keyboard("{Escape}");
    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
    await userEvent.keyboard("{ArrowUp}");

    await expect.poll(highlighted).toBe("Cancel order");

    await userEvent.keyboard("{Escape}");
    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
    await userEvent.keyboard(" ");

    await expect.poll(highlighted).toBe("Edit address");

    await userEvent.keyboard("{Escape}");
    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
    await userEvent.keyboard("{ArrowDown}");

    await expect.poll(highlighted).toBe("Edit address");
  },
);

test(
  "the arrow keys, Home and End move through the rows and wrap at the ends, stopping on a disabled row",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    await render(<OrderActions />);

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect.poll(highlighted).toBe("Edit address");

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect.poll(highlighted).toBe("Export as PDF");

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect.poll(highlighted).toBe("Edit address");

    await userEvent.keyboard("{ArrowUp}");
    await expect.poll(highlighted).toBe("Cancel order");

    await userEvent.keyboard("{Home}");
    await expect.poll(highlighted).toBe("Edit address");

    await userEvent.keyboard("{End}");
    await expect.poll(highlighted).toBe("Cancel order");

    await userEvent.keyboard("d");
    await expect.poll(highlighted).toBe("Duplicate order");
  },
);

test(
  "choosing a row runs it, closes the menu and returns focus to the button",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const chosen: string[] = [];
    const screen = await render(<OrderActions chosen={chosen} />);
    const trigger = screen.getByRole("button", { name: "Order #2041" });

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{ArrowDown}{Enter}");

    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    expect(chosen).toEqual(["duplicate"]);

    await trigger.click();
    await screen.getByRole("menuitem", { name: "Cancel order" }).click();

    expect(chosen).toEqual(["duplicate", "cancel"]);
  },
);

test(
  "a disabled row is announced as unavailable and does nothing when chosen",
  { meta: { criteria: ["4.1.2"] } },
  async () => {
    const chosen: string[] = [];
    const screen = await render(<OrderActions chosen={chosen} />);

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    const row = screen.getByRole("menuitem", { name: "Export as PDF" });

    await expect.element(row).toHaveAttribute("aria-disabled", "true");

    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");

    await expect.element(screen.getByRole("menu")).toBeVisible();
    expect(chosen).toEqual([]);
  },
);

test(
  "Escape, Tab or a click outside closes a menu without choosing",
  { meta: { criteria: ["2.1.1", "2.1.2", "2.4.3"] } },
  async () => {
    const chosen: string[] = [];
    const screen = await render(<OrderActions chosen={chosen} />);
    const trigger = screen.getByRole("button", { name: "Order #2041" });

    await trigger.click();
    await userEvent.keyboard("{Escape}");
    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();

    await trigger.click();
    await userEvent.keyboard("{Tab}");
    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();

    await trigger.click();
    await userEvent.click(document.body, { position: { x: 1200, y: 700 } });
    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();

    expect(chosen).toEqual([]);
  },
);

test(
  "a group of rows is named by its heading",
  { meta: { criteria: ["1.3.1", "4.1.2"] } },
  async () => {
    const screen = await render(
      <Menu trigger={<Button>Export</Button>} label="Export">
        <MenuGroup label="Format">
          <MenuItem>CSV</MenuItem>
          <MenuItem>Excel</MenuItem>
        </MenuGroup>
      </Menu>,
    );

    await screen.getByRole("button", { name: "Export" }).click();

    await expect
      .element(screen.getByRole("group", { name: "Format" }))
      .toBeVisible();
  },
);

test("a menu from a button at the end of the page lines up with that button's end edge", async () => {
  const screen = await render(
    <main className="flex justify-end p-10">
      <Menu trigger={<Button aria-label="More">⋯</Button>} label="More">
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
      </Menu>
    </main>,
  );
  const trigger = screen.getByRole("button", { name: "More" });

  await trigger.click();

  const menu = screen.getByRole("menu");

  await expect.element(menu).not.toHaveAttribute("data-starting-style");

  const triggerBox = trigger.element().getBoundingClientRect();
  const menuBox = menu.element().getBoundingClientRect();

  expect(Math.abs(menuBox.right - triggerBox.right)).toBeLessThanOrEqual(1);
  expect(Math.round(menuBox.top - triggerBox.bottom)).toBe(8);
});

test("a menu lines up with its button's start edge, 8px below it, and stays inside a phone's width", async () => {
  await page.viewport(360, 640);

  const screen = await render(<OrderActions />);
  const trigger = screen.getByRole("button", { name: "Order #2041" });

  await trigger.click();

  const menu = screen.getByRole("menu");

  await expect.element(menu).not.toHaveAttribute("data-starting-style");

  const triggerBox = trigger.element().getBoundingClientRect();
  const menuBox = menu.element().getBoundingClientRect();

  expect(Math.abs(menuBox.left - triggerBox.left)).toBeLessThanOrEqual(1);
  expect(Math.round(menuBox.top - triggerBox.bottom)).toBe(8);
  expect(menuBox.right).toBeLessThanOrEqual(360 - 16);

  await page.viewport(1280, 800);
});

test("an open menu with a highlighted destructive row passes an accessibility scan", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");

  const screen = await render(<OrderActions />);
  const closed = await axe.run(screen.container);

  await userEvent.tab();
  await userEvent.keyboard("{ArrowUp}");
  await expect.poll(highlighted).toBe("Cancel order");

  const open = await axe.run(screen.getByRole("menu").element());

  expect([...closed.violations, ...open.violations]).toEqual([]);

  await expect(scanRecord(closed, open)).toMatchFileSnapshot(
    "../../../../accessibility/menu.json",
  );
});
