import {
  Table,
  TableBody,
  type TableColumn,
  TableFooter,
  TableRow,
} from "../index";

export const orderColumns: TableColumn[] = [
  { id: "order", label: "Order" },
  { id: "placed", label: "Placed", className: "whitespace-nowrap" },
  { id: "status", label: "Status" },
  { id: "total", label: "Total", numeric: true },
];

export const orders = [
  {
    order: "#1042",
    placed: "3 December",
    status: "On its way",
    total: "€84.00",
  },
  {
    order: "#1037",
    placed: "28 November",
    status: "Delivered to 12 Calle Mayor, left with the neighbour at number 14",
    total: "€126.50",
  },
  {
    order: "#1029",
    placed: "19 November",
    status: "Delivered",
    total: "€9.90",
  },
];

export function Orders({ rows = orders }: { rows?: typeof orders }) {
  return (
    <Table
      caption="Your orders"
      description="The last 30 days"
      empty="No orders yet. Your first one shows here."
      columns={orderColumns}
    >
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.order} cells={row} />
        ))}
      </TableBody>
      <TableFooter>
        <TableRow cells={{ order: "Total", total: "€220.40" }} />
      </TableFooter>
    </Table>
  );
}
