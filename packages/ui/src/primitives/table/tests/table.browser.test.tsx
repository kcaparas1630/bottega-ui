import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Table, TableBody, TableRow } from "../index";
import { orderColumns, Orders } from "./orders";

afterEach(async () => {
  await page.viewport(414, 896);
  document.documentElement.dir = "";
});

test("on a wide screen a table is named by its caption, with column headers and each row named by its title cell", async () => {
  await page.viewport(1024, 768);

  const screen = await render(<Orders />);
  const table = screen.getByRole("table", { name: "Your orders" });

  await expect.element(table).toBeVisible();
  await expect.element(table).toHaveAccessibleDescription("The last 30 days");
  await expect
    .element(screen.getByRole("columnheader", { name: "Placed" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("rowheader", { name: "#1042" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("cell", { name: "3 December", exact: true }))
    .toBeVisible();
});

test("on a phone the column headers are gone and every cell carries its column's name", async () => {
  await page.viewport(390, 844);

  const screen = await render(<Orders />);

  await expect.element(screen.getByRole("table")).toBeVisible();
  expect(screen.getByRole("columnheader").query()).toBeNull();
  await expect
    .element(screen.getByRole("cell", { name: "Placed 3 December" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("rowheader", { name: "Order #1042" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("cell", { name: "Total €84.00" }))
    .toBeVisible();
});

test("on a phone each row is one item, with its title and value on the first line and nothing wider than the table", async () => {
  await page.viewport(390, 844);

  const screen = await render(<Orders />);
  const table = screen.getByRole("table").element();
  const title = screen
    .getByRole("rowheader", { name: "Order #1042" })
    .element()
    .getBoundingClientRect();
  const value = screen
    .getByRole("cell", { name: "Total €84.00" })
    .element()
    .getBoundingClientRect();
  const placed = screen
    .getByRole("cell", { name: "Placed 3 December" })
    .element()
    .getBoundingClientRect();

  expect(Math.round(value.top)).toBe(Math.round(title.top));
  expect(value.left).toBeGreaterThan(title.right);
  expect(placed.top).toBeGreaterThanOrEqual(title.bottom);
  expect(table.scrollWidth).toBeLessThanOrEqual(table.clientWidth);
});

test("the first column names each row and the last numeric column is its value on a phone", async () => {
  await page.viewport(390, 844);

  const screen = await render(<Orders />);
  const title = screen
    .getByRole("rowheader", { name: "Order #1042" })
    .element()
    .getBoundingClientRect();
  const value = screen
    .getByRole("cell", { name: "Total €84.00" })
    .element()
    .getBoundingClientRect();

  expect(Math.round(value.top)).toBe(Math.round(title.top));
});

function OneRow({ cells }: { cells: Record<string, string> }) {
  return (
    <Table caption="Your orders" columns={orderColumns}>
      <TableBody>
        <TableRow cells={cells} />
      </TableBody>
    </Table>
  );
}

test("a row that leaves a column out keeps every other cell under its own header", async () => {
  await page.viewport(1024, 768);

  const screen = await render(
    <OneRow cells={{ order: "#1042", total: "€84.00" }} />,
  );
  const total = screen
    .getByRole("cell", { name: "€84.00", exact: true })
    .element()
    .getBoundingClientRect();
  const header = screen
    .getByRole("columnheader", { name: "Total" })
    .element()
    .getBoundingClientRect();

  expect(screen.getByRole("cell").elements()).toHaveLength(3);
  expect(Math.round(total.right)).toBe(Math.round(header.right));
});

test("a row with a cell for a column the table does not have warns while developing", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

  await render(<OneRow cells={{ order: "#1042", colour: "Blue" }} />);

  expect(warn).toHaveBeenCalledWith(expect.stringContaining("colour"));
  warn.mockRestore();
});

test("rows wrapped in the host's own component still carry the right column names on a phone", async () => {
  await page.viewport(390, 844);

  function Wrapped() {
    return (
      <>
        <TableRow
          cells={{ order: "#1042", placed: "3 December", total: "€84.00" }}
        />
      </>
    );
  }

  const screen = await render(
    <Table caption="Your orders" columns={orderColumns}>
      <TableBody>
        <Wrapped />
      </TableBody>
    </Table>,
  );

  await expect
    .element(screen.getByRole("cell", { name: "Placed 3 December" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("cell", { name: "Total €84.00" }))
    .toBeVisible();
});

test("a numeric column lines its figures up at the end edge", async () => {
  await page.viewport(1024, 768);

  const screen = await render(<Orders />);
  const cell = screen.getByRole("cell", { name: "€84.00" }).element();

  expect(getComputedStyle(cell).textAlign).toBe("end");
  expect(getComputedStyle(cell).fontVariantNumeric).toContain("tabular-nums");
});

test("a column's own classes reach its cells, such as keeping a date on one line", async () => {
  await page.viewport(800, 768);

  const screen = await render(<Orders />);
  const cell = screen
    .getByRole("cell", { name: "28 November", exact: true })
    .element();

  expect(getComputedStyle(cell).whiteSpace).toBe("nowrap");
});

test("an empty footer cell shows nothing on a phone", async () => {
  await page.viewport(390, 844);

  const screen = await render(<Orders />);
  const footer = screen.container.querySelector("tfoot");

  expect(footer instanceof HTMLElement ? footer.innerText : "").not.toContain(
    "Placed",
  );
});

test("on a phone the footer is the last item and its total keeps no column label", async () => {
  await page.viewport(390, 844);

  const screen = await render(<Orders />);
  const lastOrder = screen
    .getByRole("cell", { name: "Total €9.90" })
    .element()
    .getBoundingClientRect();
  const footerTotal = screen
    .getByRole("cell", { name: "€220.40", exact: true })
    .element()
    .getBoundingClientRect();

  expect(footerTotal.top).toBeGreaterThan(lastOrder.bottom);
  await expect
    .element(screen.getByRole("rowheader", { name: "Total", exact: true }))
    .toBeVisible();
});

test("in a right-to-left page a wide table puts its figures on the left edge", async () => {
  await page.viewport(1024, 768);
  document.documentElement.dir = "rtl";

  const screen = await render(<Orders />);
  const total = screen
    .getByRole("cell", { name: "€84.00", exact: true })
    .element()
    .getBoundingClientRect();
  const order = screen
    .getByRole("rowheader", { name: "#1042" })
    .element()
    .getBoundingClientRect();

  expect(total.right).toBeLessThan(order.left);
});

test("a table with no rows says why, wide and on a phone", async () => {
  for (const width of [1024, 390]) {
    await page.viewport(width, 800);

    const screen = await render(<Orders rows={[]} />);

    await expect
      .element(screen.getByText("No orders yet. Your first one shows here."))
      .toBeVisible();
    await screen.unmount();
  }
});

test("in a right-to-left page the title sits on the right and the value on the left", async () => {
  await page.viewport(390, 844);
  document.documentElement.dir = "rtl";

  const screen = await render(<Orders />);
  const title = screen
    .getByRole("rowheader", { name: "Order #1042" })
    .element()
    .getBoundingClientRect();
  const value = screen
    .getByRole("cell", { name: "Total €84.00" })
    .element()
    .getBoundingClientRect();

  expect(value.right).toBeLessThan(title.left);
});

test("a table passes an accessibility scan wide and on a phone", async () => {
  const { default: axe } = await import("axe-core");
  const scans = [];

  for (const width of [1024, 390]) {
    await page.viewport(width, 800);

    const screen = await render(
      <main>
        <Orders />
      </main>,
    );

    scans.push(await axe.run(screen.container));
    await screen.unmount();
  }

  expect(scans.flatMap((scan) => scan.violations)).toEqual([]);

  await expect(scanRecord(...scans)).toMatchFileSnapshot(
    "../../../../accessibility/table.json",
  );
});
