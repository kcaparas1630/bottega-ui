import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { scanRecord } from "../../../tokens/tests/wcag-criteria";
import { Orders } from "./orders";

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

test("without kinds the first column is the title and the last numeric column is the value", async () => {
  await page.viewport(390, 844);

  const screen = await render(<Orders kinds={false} />);

  await expect
    .element(screen.getByRole("rowheader", { name: "Order #1042" }))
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

test("a cell takes the host's own classes, such as keeping a date on one line", async () => {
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
