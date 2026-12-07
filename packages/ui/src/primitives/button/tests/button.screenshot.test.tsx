import { expect, test } from "vitest";
import { userEvent, type Locator } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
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

for (const hovered of [false, true]) {
  test(`a forward primary button looks as designed when ${hovered ? "hovered" : "at rest"}`, async () => {
    const screen = await render(
      <div
        className={`w-72 bg-stone-ground p-4 ${hovered ? "" : "pointer-events-none"}`}
        data-testid="stage"
      >
        <Button variant="primary" forward>
          Continue to payment
        </Button>
      </div>,
    );
    if (hovered) {
      await userEvent.hover(screen.getByRole("button"));
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`primary-forward-${hovered ? "hovered" : "at-rest"}`);
  });
}

const linkStates = states.filter((state) =>
  ["at rest", "hovered", "focused"].includes(state.name),
);

for (const variant of ["primary", "quiet"] as const) {
  for (const state of linkStates) {
    test(`a ${variant} button rendered as a link looks as designed when ${state.name}`, async () => {
      const screen = await render(
        <div
          className={`w-72 bg-stone-ground p-4 ${state.name === "hovered" ? "" : "pointer-events-none"}`}
          data-testid="stage"
        >
          <Button variant={variant} forward render={<a href="#placed" />}>
            Continue to payment
          </Button>
        </div>,
      );

      await state.reach?.(screen.getByRole("link"));

      await expect
        .element(screen.getByTestId("stage"))
        .toMatchScreenshot(
          `${variant}-as-link-${state.name.replaceAll(" ", "-")}`,
        );
    });
  }
}

for (const [name, layout] of [
  [
    "inside a sentence",
    <p key="sentence" className="max-w-[46ch] text-base text-timetable-grey">
      We sent a code to maria@example.com. Didn&apos;t get it?{" "}
      <Button variant="link">Resend code</Button> or{" "}
      <Button variant="link">change the email</Button>.
    </p>,
  ],
  [
    "beside a primary button",
    <div key="beside" className="flex items-center gap-5">
      <Button variant="primary">Continue to payment</Button>
      <Button variant="link">Back to cart</Button>
    </div>,
  ],
] as const) {
  test(`a link button looks as designed ${name}`, async () => {
    const screen = await render(
      <div
        className="pointer-events-none w-[28rem] bg-stone-ground p-4"
        data-testid="stage"
      >
        {layout}
      </div>,
    );

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`link-${name.replaceAll(" ", "-")}`);
  });
}
