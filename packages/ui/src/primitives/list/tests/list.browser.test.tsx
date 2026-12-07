import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button } from "bottega-ui";
import { List, ListRow } from "../index";

function Order() {
  return (
    <List label="Your order" empty="Your cart is empty">
      <ListRow title="Linen apron, ink" detail="1 × €48.00" value="€48.00" />
      <ListRow
        title="Brass pen nib set"
        detail="2 × €18.00"
        value="€36.00"
        action={<Button>Remove brass pen nib set</Button>}
      />
    </List>
  );
}

test("a list is named and reads as a list of its rows", async () => {
  const screen = await render(<Order />);
  const list = screen.getByRole("list", { name: "Your order" });

  await expect.element(list).toBeVisible();
  expect(screen.getByRole("listitem").elements()).toHaveLength(2);
});

test("each row reads its title, its detail and its value in order", async () => {
  const screen = await render(<Order />);
  const [apron] = screen.getByRole("listitem").elements();

  expect(apron?.textContent).toMatch(
    /^Linen apron, ink\s*1 × €48\.00\s*€48\.00$/,
  );
});

test("a row's action is a button reached with Tab", async () => {
  const screen = await render(<Order />);

  await userEvent.tab();

  await expect
    .element(screen.getByRole("button", { name: "Remove brass pen nib set" }))
    .toHaveFocus();
});

test("a selected row tells assistive technology it is selected, in the language it is given", async () => {
  const screen = await render(
    <List
      label="Dirección de entrega"
      empty="Sin direcciones"
      selectedName="Seleccionada"
    >
      <ListRow title="Calle de la Palma 14, 2B" detail="Madrid" selected />
      <ListRow title="Avenida de América 3" detail="Madrid" />
    </List>,
  );
  const [chosen, other] = screen.getByRole("listitem").elements();

  expect(chosen?.textContent).toContain("Seleccionada");
  expect(other?.textContent).not.toContain("Seleccionada");
});

test("a list with no rows says it is empty", async () => {
  const screen = await render(
    <List label="Your order" empty="Your cart is empty" />,
  );

  await expect.element(screen.getByText("Your cart is empty")).toBeVisible();
  expect(screen.getByRole("listitem").query()).toBeNull();
});

test("a list whose rows are all left out shows its empty message", async () => {
  const rows: string[] = [];
  const screen = await render(
    <List label="Your order" empty="Your cart is empty">
      {rows.length > 0 && rows.map((row) => <ListRow key={row} title={row} />)}
      {null}
    </List>,
  );

  await expect.element(screen.getByText("Your cart is empty")).toBeVisible();
  expect(screen.getByRole("list").query()).toBeNull();
});

test("every state of the list passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid gap-6 bg-stone-ground p-6">
      <Order />
      <List label="Delivery address" empty="No saved addresses">
        <ListRow title="Calle de la Palma 14, 2B" detail="Madrid" selected />
      </List>
      <List label="Saved cards" empty="No saved cards" />
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/list.json",
  );
});
