import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableFoot,
  TableHeaderRow,
  TableRow,
} from "../index";
import { Orders } from "./orders";

function Basket() {
  return (
    <Table caption="Basket">
      <TableHeaderRow>
        <TableHeader>Item</TableHeader>
        <TableHeader numeric>Qty</TableHeader>
        <TableHeader numeric>Price</TableHeader>
      </TableHeaderRow>
      <TableBody>
        <TableRow>
          <TableCell>Linen apron</TableCell>
          <TableCell>2</TableCell>
          <TableCell>€96.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Brass pen</TableCell>
          <TableCell>1</TableCell>
          <TableCell>€38.50</TableCell>
        </TableRow>
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>3</TableCell>
          <TableCell>€134.50</TableCell>
        </TableRow>
      </TableFoot>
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
