import { expect, test } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Accordion, AccordionItem } from "../index";

const states = [
  { name: "closed", width: 640, open: [], disabled: false },
  { name: "one item open", width: 640, open: ["arrival"], disabled: false },
  { name: "a title hovered", width: 640, open: ["arrival"], disabled: false },
  {
    name: "a title focused from the keyboard",
    width: 640,
    open: ["arrival"],
    disabled: false,
  },
  { name: "an item disabled", width: 640, open: [], disabled: true },
  {
    name: "on a phone with one item open",
    width: 360,
    open: ["returns"],
    disabled: true,
  },
] as const;

for (const state of states) {
  test(`an accordion looks as designed when ${state.name}`, async () => {
    await page.viewport(state.width, 480);
    await commands.emulateMotionPreference("reduce");
    await userEvent.hover(page.elementLocator(document.body), {
      position: { x: 1, y: 1 },
    });

    const screen = await render(
      <div className="p-4">
        <div className="rounded-panel bg-panel-white p-6">
          <Accordion defaultValue={[...state.open]}>
            <AccordionItem value="arrival" title="When will my order arrive?">
              Orders placed before 14:00 leave the same day and arrive in two to
              four working days.
            </AccordionItem>
            <AccordionItem value="address" title="Can I change my address?">
              Until the order leaves.
            </AccordionItem>
            <AccordionItem
              value="returns"
              title="How do returns work for an order that was a gift from someone else?"
            >
              Send it back within 30 days and we refund whoever paid.
            </AccordionItem>
            <AccordionItem
              value="gift-wrap"
              title="Gift wrapping (not available)"
              disabled={state.disabled}
            >
              Not available.
            </AccordionItem>
          </Accordion>
        </div>
      </div>,
    );

    if (state.name === "a title hovered") {
      await userEvent.hover(
        screen.getByRole("button", { name: "Can I change my address?" }),
      );
    }

    if (state.name === "a title focused from the keyboard") {
      await userEvent.tab();
      await userEvent.tab();
    }

    await expect
      .poll(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation.playState === "running").length,
      )
      .toBe(0);

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `accordion-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
