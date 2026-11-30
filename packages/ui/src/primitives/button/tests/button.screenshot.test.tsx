import { expect, test } from "vitest";
import { userEvent, type Locator } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Button, type ButtonVariant } from "../index";

type ButtonState = {
  name: string;
  properties?: { disabled?: boolean; loading?: boolean };
  label?: string;
  reach?: (button: Locator) => Promise<void>;
};

const variants: ButtonVariant[] = ["primary", "quiet", "destructive"];

const states: ButtonState[] = [
  { name: "default" },
  { name: "hover", reach: (button) => userEvent.hover(button) },
  { name: "focus", reach: () => userEvent.tab() },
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
    name: "long text",
    label: "Continue to payment and confirm the delivery address",
  },
];

for (const variant of variants) {
  for (const state of states) {
    test(`a ${variant} button looks right when ${state.name}`, async () => {
      const screen = await render(
        <div
          className={`w-72 bg-stone-ground p-4 ${state.name === "hover" ? "" : "pointer-events-none"}`}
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
        .toMatchScreenshot(`${variant}-${state.name.replace(" ", "-")}`);

      await userEvent.keyboard("[/Space]");
    });
  }
}
