import { expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Pager, type PagerPage } from "../index";

const gettingStarted: PagerPage = { label: "Getting started", href: "#start" };
const button: PagerPage = { label: "Button", href: "#button" };
const longTitle: PagerPage = {
  label: "Theming a styled component without ejecting it from the package",
  href: "#theming",
};

const states = [
  { name: "both links", width: 800, previous: gettingStarted, next: button },
  { name: "the next link only", width: 800, next: button },
  { name: "the previous link only", width: 800, previous: gettingStarted },
  {
    name: "a link hovered",
    width: 800,
    previous: gettingStarted,
    next: button,
  },
  {
    name: "a link focused from the keyboard",
    width: 800,
    previous: gettingStarted,
    next: button,
  },
  { name: "a long title", width: 800, previous: longTitle, next: longTitle },
  { name: "on a phone", width: 360, previous: gettingStarted, next: button },
  { name: "a long title on a phone", width: 360, next: longTitle },
] as const;

for (const state of states) {
  test(`a pager looks as designed with ${state.name}`, async () => {
    await page.viewport(state.width, 420);
    await commands.emulateMotionPreference("reduce");
    await userEvent.hover(page.elementLocator(document.body), {
      position: { x: 1, y: 1 },
    });

    const screen = await render(
      <div className="bg-stone-ground p-6">
        <Pager
          previous={"previous" in state ? state.previous : undefined}
          next={"next" in state ? state.next : undefined}
        />
      </div>,
    );

    await document.fonts.ready;

    if (state.name === "a link hovered") {
      const next = screen.getByRole("link", { name: "Next Button" });

      await userEvent.hover(next);
      await expect.poll(() => next.element().matches(":hover")).toBe(true);
      await expect
        .poll(() => next.element().getAnimations({ subtree: true }).length)
        .toBe(0);
    }

    if (state.name === "a link focused from the keyboard") {
      await userEvent.tab();
      await expect
        .element(screen.getByRole("link", { name: "Previous Getting started" }))
        .toHaveFocus();
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `pager-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
