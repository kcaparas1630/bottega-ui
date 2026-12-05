import { expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Prose } from "../index";
import { CaringForLinen } from "./article";

const states = [
  { name: "an article on a phone", width: 390, height: 1500 },
  { name: "an article on a wide screen", width: 900, height: 1300 },
  { name: "a link hovered", width: 900, height: 420 },
  { name: "a link focused from the keyboard", width: 900, height: 420 },
] as const;

for (const state of states) {
  test(`prose looks as designed with ${state.name}`, async () => {
    await page.viewport(state.width, state.height);
    await commands.emulateMotionPreference("reduce");
    await userEvent.hover(page.elementLocator(document.body), {
      position: { x: 1, y: 1 },
    });

    const screen = await render(
      <div className="p-4">
        <div className="rounded-panel border-2 border-sign-ink bg-panel-white px-6 py-8 sm:px-12">
          <Prose>
            <CaringForLinen />
          </Prose>
        </div>
      </div>,
    );

    if (state.name === "a link hovered") {
      await userEvent.hover(
        screen.getByRole("link", { name: "our care guide" }),
      );
    }

    if (state.name === "a link focused from the keyboard") {
      await userEvent.tab();
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `prose-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
