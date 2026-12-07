import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Breadcrumb, Breadcrumbs } from "../index";
import { DeliveryAddress } from "./delivery-address";

const wide = 1024;
const phone = 390;

afterEach(async () => {
  await page.viewport(414, 896);
  document.documentElement.dir = "";
});

test("breadcrumbs are a navigation landmark named Breadcrumb holding an ordered list of links that ends with the current page, which is not a link", async () => {
  await page.viewport(wide, 768);

  const screen = await render(<DeliveryAddress />);
  const landmark = screen.getByRole("navigation", { name: "Breadcrumb" });

  await expect.element(landmark).toBeVisible();
  expect(landmark.getByRole("list").element().tagName).toBe("OL");
  expect(landmark.getByRole("listitem").elements()).toHaveLength(4);
  await expect
    .element(landmark.getByRole("link", { name: "Home", exact: true }))
    .toHaveAttribute("href", "/");
  await expect
    .element(landmark.getByRole("link", { name: "Orders", exact: true }))
    .toHaveAttribute("href", "/orders");
  await expect
    .element(landmark.getByRole("link", { name: "Order #2041", exact: true }))
    .toHaveAttribute("href", "/orders/2041");
  expect(landmark.getByRole("link").elements()).toHaveLength(3);
  await expect
    .element(landmark.getByText("Delivery address"))
    .toHaveAttribute("aria-current", "page");
});

test("breadcrumbs take the name a host gives them", async () => {
  const screen = await render(<DeliveryAddress name="You are here" />);

  await expect
    .element(screen.getByRole("navigation", { name: "You are here" }))
    .toBeVisible();
});

test("the separators between breadcrumbs are hidden from assistive technology, are in no link's name, and none comes before the first breadcrumb", async () => {
  await page.viewport(wide, 768);

  const screen = await render(<DeliveryAddress />);
  const separators = screen.getByText("/", { exact: true }).elements();

  expect(separators).toHaveLength(4);
  expect(
    separators.every(
      (separator) => separator.getAttribute("aria-hidden") === "true",
    ),
  ).toBe(true);
  expect(
    screen
      .getByRole("link")
      .elements()
      .map((link) => link.textContent),
  ).toEqual(["Home", "Orders", "Order #2041"]);
  expect(
    separators.map((separator) => separator.getClientRects().length),
  ).toEqual([0, 1, 1, 1]);
});

test("a breadcrumb given the host's own link is drawn as that link, with its label and the same underline as any other", async () => {
  await page.viewport(wide, 768);

  const screen = await render(
    <Breadcrumbs>
      <Breadcrumb href="/">Home</Breadcrumb>
      <Breadcrumb render={<a href="/orders" data-router-link="" />}>
        Orders
      </Breadcrumb>
      <Breadcrumb current>Order #2041</Breadcrumb>
    </Breadcrumbs>,
  );
  const routed = screen.getByRole("link", { name: "Orders", exact: true });
  const plain = screen.getByRole("link", { name: "Home", exact: true });

  await expect.element(routed).toHaveAttribute("data-router-link");
  await expect.element(routed).toHaveAttribute("href", "/orders");
  await expect.element(routed).toHaveTextContent("Orders");

  const routedLook = getComputedStyle(routed.element());
  const plainLook = getComputedStyle(plain.element());

  expect(routedLook.textDecorationLine).toBe("underline");
  expect(routedLook.textDecorationThickness).toBe("2px");
  expect(routedLook.textDecorationThickness).toBe(
    plainLook.textDecorationThickness,
  );
  expect(routedLook.color).toBe(plainLook.color);
});

test(
  "Tab moves through the links in order and passes over the current page",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    await page.viewport(wide, 768);

    const screen = await render(
      <>
        <DeliveryAddress />
        <button type="button">Save</button>
      </>,
    );

    for (const name of ["Home", "Orders", "Order #2041"]) {
      await userEvent.tab();
      await expect
        .element(screen.getByRole("link", { name, exact: true }))
        .toHaveFocus();
    }

    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Save" }))
      .toHaveFocus();
  },
);

test(
  "on a phone only the link to the parent page is shown or read out, and Tab reaches it and nothing else",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    await page.viewport(phone, 844);

    const screen = await render(
      <>
        <DeliveryAddress />
        <button type="button">Save</button>
      </>,
    );
    const parent = screen.getByRole("link", { name: "Order #2041" });

    await expect.element(parent).toBeVisible();
    expect(screen.getByRole("link").elements()).toHaveLength(1);
    expect(screen.getByRole("listitem").elements()).toHaveLength(1);
    await expect.element(screen.getByText("Home")).not.toBeVisible();
    await expect
      .element(screen.getByText("Orders", { exact: true }))
      .not.toBeVisible();
    await expect
      .element(screen.getByText("Delivery address"))
      .not.toBeVisible();
    expect(
      screen
        .getByText("/", { exact: true })
        .elements()
        .map((separator) => separator.getClientRects().length),
    ).toEqual([0, 0, 0, 0]);

    await userEvent.tab();
    await expect.element(parent).toHaveFocus();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Save" }))
      .toHaveFocus();
  },
);

test("on a phone the link to the parent page is at least 44px tall and carries an arrow that is not read out", async () => {
  await page.viewport(phone, 844);

  const screen = await render(<DeliveryAddress />);
  const parent = screen.getByRole("link", { name: "Order #2041" }).element();
  const arrow = parent.querySelector("svg");

  expect(parent.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  expect(parent.textContent).toBe("Order #2041");
  expect(arrow?.getAttribute("aria-hidden")).toBe("true");
  expect(arrow?.getClientRects()).toHaveLength(1);
});

test("on a wide screen no link shows the arrow", async () => {
  await page.viewport(wide, 768);

  const screen = await render(<DeliveryAddress />);
  const arrows = screen
    .getByRole("link")
    .elements()
    .map((link) => link.querySelector("svg")?.getClientRects().length);

  expect(arrows).toEqual([0, 0, 0]);
});

test("breadcrumbs follow their own width, not the screen's", async () => {
  await page.viewport(wide, 768);

  const screen = await render(
    <div style={{ width: 360 }}>
      <DeliveryAddress />
    </div>,
  );

  await expect
    .element(screen.getByRole("link", { name: "Order #2041" }))
    .toBeVisible();
  expect(screen.getByRole("link").elements()).toHaveLength(1);
});

test("a link is set at weight 700 and the current page at weight 800 with no underline", async () => {
  await page.viewport(wide, 768);

  const screen = await render(<DeliveryAddress />);
  const link = getComputedStyle(
    screen.getByRole("link", { name: "Orders", exact: true }).element(),
  );
  const current = getComputedStyle(
    screen.getByText("Delivery address").element(),
  );

  expect(link.fontWeight).toBe("700");
  expect(current.fontWeight).toBe("800");
  expect(current.textDecorationLine).toBe("none");
});

test("on a phone, breadcrumbs that hold only the current page show it, so the landmark is never empty", async () => {
  await page.viewport(phone, 844);

  const screen = await render(
    <Breadcrumbs>
      <Breadcrumb current>Home</Breadcrumb>
    </Breadcrumbs>,
  );

  await expect.element(screen.getByText("Home")).toBeVisible();
  await expect
    .element(screen.getByText("Home"))
    .toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("listitem").elements()).toHaveLength(1);
  expect(
    screen.getByText("/", { exact: true }).element().getClientRects(),
  ).toHaveLength(0);
});

test("on a phone, breadcrumbs with no current page show their last link as the way back, so a trail of links never disappears", async () => {
  await page.viewport(phone, 844);

  const screen = await render(
    <Breadcrumbs>
      <Breadcrumb href="/">Home</Breadcrumb>
      <Breadcrumb href="/orders">Orders</Breadcrumb>
      <Breadcrumb href="/orders/2041">Order #2041</Breadcrumb>
    </Breadcrumbs>,
  );
  const parent = screen.getByRole("link", { name: "Order #2041" });

  await expect.element(parent).toBeVisible();
  expect(screen.getByRole("link").elements()).toHaveLength(1);
  expect(
    parent.element().getBoundingClientRect().height,
  ).toBeGreaterThanOrEqual(44);
  expect(parent.element().querySelector("svg")?.getClientRects()).toHaveLength(
    1,
  );
});

test("on a phone, the arrow of a parent page whose name wraps sits on the name's first line", async () => {
  await page.viewport(phone, 844);

  const screen = await render(
    <Breadcrumbs>
      <Breadcrumb href="/kitchen/textiles/aprons/cross-back">
        Cross-back aprons with a brass buckle, a deep pocket and long ties
      </Breadcrumb>
      <Breadcrumb current>Linen apron in oat</Breadcrumb>
    </Breadcrumbs>,
  );
  const parent = screen.getByRole("link").element();
  const arrow = parent.querySelector("svg")?.getBoundingClientRect();
  const range = document.createRange();

  range.selectNodeContents(parent);

  const [firstLine, ...otherLines] = [...range.getClientRects()].filter(
    (line) => line.width > 0 && line.left > (arrow?.right ?? 0),
  );

  expect(otherLines.length).toBeGreaterThan(0);
  expect(
    Math.abs(
      (arrow?.top ?? 0) +
        (arrow?.height ?? 0) / 2 -
        ((firstLine?.top ?? 0) + (firstLine?.height ?? 0) / 2),
    ),
  ).toBeLessThanOrEqual(1);
});

test("the focus ring of a link clears the separators beside it and the row above it", async () => {
  await page.viewport(wide, 768);

  const screen = await render(
    <div style={{ width: 700 }}>
      <Breadcrumbs>
        <Breadcrumb href="/">Home</Breadcrumb>
        <Breadcrumb href="/kitchen">Kitchen and dining</Breadcrumb>
        <Breadcrumb href="/kitchen/textiles">
          Table linen, aprons and tea towels
        </Breadcrumb>
        <Breadcrumb href="/kitchen/textiles/aprons">
          Aprons in washed Portuguese linen
        </Breadcrumb>
        <Breadcrumb href="/kitchen/textiles/aprons/cross-back">
          Cross-back aprons with a brass buckle
        </Breadcrumb>
        <Breadcrumb current>Linen apron in oat</Breadcrumb>
      </Breadcrumbs>
    </div>,
  );
  const ring = 6;
  const links = screen
    .getByRole("link")
    .elements()
    .map((link) => link.getBoundingClientRect());
  const [home, kitchen] = links;
  const secondRow = links.find((link) => link.top > (home?.bottom ?? 0));
  const [separator] = screen
    .getByText("/", { exact: true })
    .elements()
    .map((each) => each.getBoundingClientRect())
    .filter((each) => each.width > 0);

  expect(secondRow).toBeDefined();
  expect((secondRow?.top ?? 0) - (home?.bottom ?? 0)).toBeGreaterThan(ring);
  expect((separator?.left ?? 0) - (home?.right ?? 0)).toBeGreaterThan(ring);
  expect((kitchen?.left ?? 0) - (separator?.right ?? 0)).toBeGreaterThan(ring);
});

test("breadcrumbs placed in a row beside something else keep their own width and show every link", async () => {
  await page.viewport(wide, 768);

  const screen = await render(
    <header style={{ display: "flex", justifyContent: "space-between" }}>
      <DeliveryAddress />
      <button type="button">Save</button>
    </header>,
  );

  for (const name of ["Home", "Orders", "Order #2041"]) {
    await expect
      .element(screen.getByRole("link", { name, exact: true }))
      .toBeVisible();
  }

  await expect.element(screen.getByText("Delivery address")).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Save" }))
    .toBeVisible();
});

test("the arrow of the link to the parent page points the other way when the page reads right to left", async () => {
  await page.viewport(phone, 844);

  const screen = await render(<DeliveryAddress />);
  const arrow = screen
    .getByRole("link", { name: "Order #2041" })
    .element()
    .querySelector("svg");

  expect(arrow === null ? "" : getComputedStyle(arrow).scale).toBe("none");

  document.documentElement.dir = "rtl";

  expect(arrow === null ? "" : getComputedStyle(arrow).scale).toBe("-1 1");
});

test("breadcrumbs pass an accessibility scan wide and on a phone", async () => {
  const { default: axe } = await import("axe-core");
  const scans = [];

  for (const width of [wide, phone]) {
    await page.viewport(width, 800);

    const screen = await render(
      <main>
        <h1>Delivery address</h1>
        <DeliveryAddress />
      </main>,
    );

    scans.push(await axe.run(screen.container));
    await screen.unmount();
  }

  expect(scans.flatMap((scan) => scan.violations)).toEqual([]);

  await expect(scanRecord(...scans)).toMatchFileSnapshot(
    "../../../../accessibility/breadcrumbs.json",
  );
});
