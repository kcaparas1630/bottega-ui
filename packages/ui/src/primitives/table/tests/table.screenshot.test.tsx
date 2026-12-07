import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Table, TableBody, TableFooter, TableRow } from "../index";
import { Orders } from "./orders";

function Basket() {
  return (
    <Table
      caption="Basket"
      columns={[
        { id: "item", label: "Item" },
        { id: "quantity", label: "Qty", numeric: true },
        { id: "price", label: "Price", numeric: true },
      ]}
    >
      <TableBody>
        <TableRow
          cells={{ item: "Linen apron", quantity: "2", price: "€96.00" }}
        />
        <TableRow
          cells={{ item: "Brass pen", quantity: "1", price: "€38.50" }}
        />
      </TableBody>
      <TableFooter>
        <TableRow cells={{ item: "Total", quantity: "3", price: "€134.50" }} />
      </TableFooter>
    </Table>
  );
}

const states = [
  { name: "orders on a wide screen", width: 800, table: <Orders /> },
  { name: "orders on a phone", width: 390, table: <Orders /> },
  { name: "a basket on a wide screen", width: 800, table: <Basket /> },
  { name: "a basket on a phone", width: 390, table: <Basket /> },
  { name: "empty on a wide screen", width: 800, table: <Orders rows={[]} /> },
  { name: "empty on a phone", width: 390, table: <Orders rows={[]} /> },
];

for (const state of states) {
  test(`a table looks as designed: ${state.name}`, async () => {
    await page.viewport(state.width, 900);

    await render(<div className="p-4">{state.table}</div>);

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `table-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
