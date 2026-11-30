import { expect, test } from "vitest";
import { userEvent, type Locator } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Button, buttonVariants } from "../index";

type ButtonState = {
  name: string;
  properties?: { disabled?: boolean; loading?: boolean };
  label?: string;
  reach?: (button: Locator) => Promise<void>;
};

const states: ButtonState[] = [
  { name: "at rest" },
  { name: "hovered", reach: (button) => userEvent.hover(button) },
  { name: "focused", reach: () => userEvent.tab() },
  {
    name: "pressed",
    reach: async () => {
      await userEvent.tab();
      await userEvent.keyboard("[Space>]");
    },
  },
  { name: "disabled", properties: { disabled: true } },
  { name: "loading", properties: { loading: true }, label: "Saving" },
  {
    name: "given a long label",
    label: "Continue to payment and confirm the delivery address",
  },
];

for (const variant of buttonVariants) {
  for (const state of states) {
    test(`a ${variant} button looks as designed when ${state.name}`, async () => {
      const screen = await render(
        <div
          className={`w-72 bg-stone-ground p-4 ${state.name === "hovered" ? "" : "pointer-events-none"}`}
          data-testid="stage"
        >
          <Button variant={variant} {...state.properties}>
            {state.label ?? "Continue to payment"}
          </Button>
        </div>,
      );
      await state.reach?.(screen.getByRole("button"));

      await expect
        .element(screen.getByTestId("stage"))
        .toMatchScreenshot(`${variant}-${state.name.replaceAll(" ", "-")}`);

      await userEvent.keyboard("[/Space]");
    });
  }
}
