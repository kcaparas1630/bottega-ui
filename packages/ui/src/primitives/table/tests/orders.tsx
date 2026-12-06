import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableFoot,
  TableHeaderRow,
  TableRow,
} from "../index";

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

export function Orders({
  rows = orders,
  kinds = true,
}: {
  rows?: typeof orders;
  kinds?: boolean;
}) {
  return (
    <Table
      caption="Your orders"
      description="The last 30 days"
      empty="No orders yet. Your first one shows here."
    >
      <TableHeaderRow>
        <TableHeader kind={kinds ? "title" : undefined}>Order</TableHeader>
        <TableHeader>Placed</TableHeader>
        <TableHeader>Status</TableHeader>
        <TableHeader numeric kind={kinds ? "value" : undefined}>
          Total
        </TableHeader>
      </TableHeaderRow>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.order}>
            <TableCell>{row.order}</TableCell>
            <TableCell className="whitespace-nowrap">{row.placed}</TableCell>
            <TableCell>{row.status}</TableCell>
            <TableCell>{row.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell />
          <TableCell />
          <TableCell>€220.40</TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  );
}
