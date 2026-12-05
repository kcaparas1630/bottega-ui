import { expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Tabs, type TabsTab } from "../index";

const apron = (
  <div className="grid gap-1.5">
    <b className="text-lg">Linen apron</b>
    <p>Washed Portuguese linen, a brass buckle and one deep pocket.</p>
  </div>
);

const apronTabs: TabsTab[] = [
  { value: "details", label: "Details", panel: apron },
  { value: "sizing", label: "Sizing", panel: <p>One size, adjustable.</p> },
  { value: "delivery", label: "Delivery", panel: <p>Leaves the same day.</p> },
  { value: "reviews", label: "Reviews (12)", panel: <p>Twelve reviews.</p> },
];

const phoneTabs: TabsTab[] = [
  apronTabs[0] ?? { value: "", label: "", panel: null },
  { value: "sizing", label: "Sizing", panel: null },
  { value: "gift-wrap", label: "Gift wrap", panel: null, disabled: true },
  { value: "delivery", label: "Delivery", panel: null },
  { value: "care", label: "Care instructions", panel: null },
];

const states = [
  { name: "resting", width: 640, tabs: apronTabs },
  { name: "a tab hovered", width: 640, tabs: apronTabs },
  { name: "a tab chosen from the keyboard", width: 640, tabs: apronTabs },
  {
    name: "wider than a phone with a disabled tab",
    width: 360,
    tabs: phoneTabs,
  },
  {
    name: "wider than a phone and scrolled to its end",
    width: 360,
    tabs: phoneTabs,
  },
] as const;

for (const state of states) {
  test(`tabs look as designed when ${state.name}`, async () => {
    await page.viewport(state.width, 360);
    await commands.emulateMotionPreference("reduce");
    await userEvent.hover(page.elementLocator(document.body), {
      position: { x: 1, y: 1 },
    });

    const screen = await render(
      <div className="p-4">
        <div className="rounded-panel border-2 border-sign-ink bg-panel-white px-6 pt-5 pb-6">
          <Tabs label="About the linen apron" tabs={[...state.tabs]} />
        </div>
      </div>,
    );

    if (state.name === "a tab hovered") {
      await userEvent.hover(screen.getByRole("tab", { name: "Sizing" }));
    }

    if (state.name === "a tab chosen from the keyboard") {
      await userEvent.tab();
      await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    }

    if (state.name.includes("scrolled to its end")) {
      const list = screen.getByRole("tablist").element();

      list.scrollLeft = list.scrollWidth;
      await expect
        .element(screen.getByRole("tablist"))
        .not.toHaveAttribute("data-continues-end");
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `tabs-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
