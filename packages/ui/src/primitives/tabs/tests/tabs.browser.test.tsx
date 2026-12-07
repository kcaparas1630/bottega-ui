import { afterEach, expect, test, vi } from "vitest";
import { useState } from "react";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Tabs } from "../index";

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(414, 896);
});

const apronTabs = [
  { value: "details", label: "Details", panel: <p>Washed linen.</p> },
  { value: "sizing", label: "Sizing", panel: <p>One size, adjustable.</p> },
  {
    value: "gift-wrap",
    label: "Gift wrap",
    panel: <p>Wrapped in paper.</p>,
    disabled: true,
  },
  {
    value: "delivery",
    label: "Delivery",
    panel: (
      <p>
        Leaves the same day. <a href="/delivery">Delivery times</a>
      </p>
    ),
  },
];

function Apron({
  onValueChange,
}: {
  onValueChange?: ((value: string) => void) | undefined;
}) {
  return (
    <Tabs
      label="About the linen apron"
      tabs={apronTabs}
      onValueChange={onValueChange}
    />
  );
}

test("tabs are a named tab list whose first tab is selected and shows its panel, named by its tab", async () => {
  const screen = await render(<Apron />);

  await expect
    .element(screen.getByRole("tablist", { name: "About the linen apron" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("tab", { name: "Details" }))
    .toHaveAttribute("aria-selected", "true");
  await expect
    .element(screen.getByRole("tabpanel", { name: "Details" }))
    .toHaveTextContent("Washed linen.");
});

test(
  "the arrow keys, Home and End move between tabs and select them, and reach a disabled tab without selecting it",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const chosen = vi.fn<(value: string) => void>();
    const screen = await render(<Apron onValueChange={chosen} />);

    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await expect
      .element(screen.getByRole("tab", { name: "Sizing" }))
      .toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect
      .element(screen.getByRole("tab", { name: "Gift wrap" }))
      .toHaveFocus();
    await expect
      .element(screen.getByRole("tabpanel", { name: "Sizing" }))
      .toBeVisible();
    await userEvent.keyboard("{ArrowRight}");
    await expect
      .element(screen.getByRole("tab", { name: "Delivery" }))
      .toHaveFocus();
    await expect
      .element(screen.getByRole("tabpanel", { name: "Delivery" }))
      .toBeVisible();
    await userEvent.keyboard("{Home}");
    await expect
      .element(screen.getByRole("tab", { name: "Details" }))
      .toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{End}");
    await expect
      .element(screen.getByRole("tab", { name: "Delivery" }))
      .toHaveAttribute("aria-selected", "true");

    expect(chosen.mock.calls.map(([value]) => value)).toEqual([
      "sizing",
      "delivery",
      "details",
      "delivery",
    ]);
  },
);

test(
  "Tab moves from the selected tab straight to the first link or field in its panel",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<Apron />);

    await userEvent.tab();
    await userEvent.keyboard("{End}");
    await userEvent.tab();

    await expect
      .element(screen.getByRole("link", { name: "Delivery times" }))
      .toHaveFocus();
  },
);

test(
  "Tab moves from the selected tab to its panel when the panel has nothing to focus inside",
  { meta: { criteria: ["2.1.1", "2.4.3"] } },
  async () => {
    const screen = await render(<Apron />);

    await userEvent.tab();
    await userEvent.tab();

    await expect
      .element(screen.getByRole("tabpanel", { name: "Details" }))
      .toHaveFocus();
  },
);

test(
  "after moving between tabs, Tab still goes into a panel's link or onto a panel with none",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(<Apron />);

    await userEvent.tab();
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{Home}");
    await userEvent.tab();
    await expect
      .element(screen.getByRole("tabpanel", { name: "Details" }))
      .toHaveFocus();

    await userEvent.tab({ shift: true });
    await userEvent.keyboard("{End}");
    await userEvent.tab();
    await expect
      .element(screen.getByRole("link", { name: "Delivery times" }))
      .toHaveFocus();
  },
);

function LateLink() {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setLoaded(true);
        }}
      >
        Load reviews
      </button>
      <Tabs
        label="Reviews"
        tabs={[
          {
            value: "reviews",
            label: "Reviews",
            panel: loaded ? (
              <a href="/reviews">Read all reviews</a>
            ) : (
              <p>Loading.</p>
            ),
          },
        ]}
      />
    </>
  );
}

test("a link that arrives in a panel after it opens takes the panel's stop", async () => {
  const screen = await render(<LateLink />);

  await screen.getByRole("button", { name: "Load reviews" }).click();
  await screen.getByRole("tab", { name: "Reviews" }).click();
  await userEvent.tab();

  await expect
    .element(screen.getByRole("link", { name: "Read all reviews" }))
    .toHaveFocus();
});

test("pressing a tab selects it and a disabled tab cannot be selected", async () => {
  const screen = await render(<Apron />);

  await screen.getByRole("tab", { name: "Sizing" }).click();
  await expect
    .element(screen.getByRole("tabpanel", { name: "Sizing" }))
    .toBeVisible();
  await screen.getByRole("tab", { name: "Gift wrap" }).click({ force: true });
  await expect
    .element(screen.getByRole("tab", { name: "Sizing" }))
    .toHaveAttribute("aria-selected", "true");
});

test("the selected tab's rule sits under it and follows a new selection", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(<Apron />);
  const rule = document.querySelector("[data-tabs-rule]");

  await screen.getByRole("tab", { name: "Sizing" }).click();

  const sizing = screen
    .getByRole("tab", { name: "Sizing" })
    .element()
    .getBoundingClientRect();

  await expect
    .poll(() => Math.round(rule?.getBoundingClientRect().left ?? 0))
    .toBe(Math.round(sizing.left));
  expect(Math.round(rule?.getBoundingClientRect().width ?? 0)).toBe(
    Math.round(sizing.width),
  );
});

test("with reduced motion the rule jumps to a new tab instead of travelling", async () => {
  await commands.emulateMotionPreference("reduce");

  await render(<Apron />);

  const rule = document.querySelector("[data-tabs-rule]");

  expect(rule && getComputedStyle(rule).transitionProperty).toBe("none");
});

test("on a phone a row of tabs wider than the screen scrolls and marks the edge it continues past", async () => {
  await page.viewport(320, 640);

  const screen = await render(
    <Tabs
      label="About the linen apron"
      tabs={[
        ...apronTabs,
        { value: "care", label: "Care instructions", panel: <p>Cold wash.</p> },
      ]}
    />,
  );
  const list = screen.getByRole("tablist").element();

  expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
  await expect
    .element(screen.getByRole("tablist"))
    .toHaveAttribute("data-continues-end");
  await expect
    .element(screen.getByRole("tablist"))
    .not.toHaveAttribute("data-continues-start");

  list.scrollLeft = 40;

  await expect
    .element(screen.getByRole("tablist"))
    .toHaveAttribute("data-continues-start");
  await expect
    .element(screen.getByRole("tablist"))
    .toHaveAttribute("data-continues-end");

  list.scrollLeft = list.scrollWidth;

  await expect
    .element(screen.getByRole("tablist"))
    .toHaveAttribute("data-continues-start");
  await expect
    .element(screen.getByRole("tablist"))
    .not.toHaveAttribute("data-continues-end");
});

test("tabs whose host holds the selection show the host's choice", async () => {
  const screen = await render(
    <Tabs label="About the linen apron" tabs={apronTabs} value="delivery" />,
  );

  await expect
    .element(screen.getByRole("tabpanel", { name: "Delivery" }))
    .toBeVisible();
});

test("tabs pass an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <main>
      <Apron />
    </main>,
  );

  const first = await axe.run(screen.container);

  await screen.getByRole("tab", { name: "Delivery" }).click();

  await expect
    .poll(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    )
    .toBe(0);

  const last = await axe.run(screen.container);

  expect([...first.violations, ...last.violations]).toEqual([]);

  await expect(scanRecord(first, last)).toMatchFileSnapshot(
    "../../../../accessibility/tabs.json",
  );
});
