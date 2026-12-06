import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Button } from "../../button";
import { Menu, MenuGroup, MenuItem, MenuSeparator } from "../index";

function OrderActions() {
  return (
    <Menu trigger={<Button>Order #2041</Button>} label="Order actions">
      <MenuItem>Edit address</MenuItem>
      <MenuItem>Duplicate order</MenuItem>
      <MenuItem>Print receipt</MenuItem>
      <MenuSeparator />
      <MenuItem destructive>Cancel order</MenuItem>
    </Menu>
  );
}

const states = [
  {
    name: "a row highlighted",
    width: 640,
    place: "justify-start",
    keys: "{Enter}{ArrowDown}",
    menu: <OrderActions />,
  },
  {
    name: "its destructive row highlighted",
    width: 640,
    place: "justify-start",
    keys: "{ArrowUp}",
    menu: <OrderActions />,
  },
  {
    name: "a disabled row highlighted under a group heading",
    width: 640,
    place: "justify-start",
    keys: "{Enter}{ArrowDown}{ArrowDown}",
    menu: (
      <Menu trigger={<Button>Export</Button>} label="Export">
        <MenuGroup label="Format">
          <MenuItem>CSV</MenuItem>
          <MenuItem>Excel</MenuItem>
          <MenuItem disabled>PDF</MenuItem>
        </MenuGroup>
      </Menu>
    ),
  },
  {
    name: "opened from an icon button at the end",
    width: 640,
    place: "justify-end",
    keys: "{Enter}",
    menu: (
      <Menu trigger={<Button aria-label="More">⋯</Button>} label="More">
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuSeparator />
        <MenuItem destructive>Delete</MenuItem>
      </Menu>
    ),
  },
  {
    name: "open on a phone",
    width: 360,
    place: "justify-start",
    keys: "{Enter}",
    menu: <OrderActions />,
  },
] as const;

for (const state of states) {
  test(`a menu looks as designed with ${state.name}`, async () => {
    await page.viewport(state.width, 420);
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });

    const screen = await render(
      <main className={`flex p-6 font-house ${state.place}`}>
        {state.menu}
      </main>,
    );

    await userEvent.tab();
    await userEvent.keyboard(state.keys);

    await expect
      .element(screen.getByRole("menu"))
      .not.toHaveAttribute("data-starting-style");

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `menu-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
