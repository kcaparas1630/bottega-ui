import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { Stepper } from "../index";

const checkout = ["Cart", "Delivery", "Payment", "Review"];

type StepperState = {
  name: string;
  current: number;
  reached?: number;
  complete?: boolean;
  steps?: string[];
  width: "wide" | "narrow";
  positionText?: "step and position" | "position only";
};

const states: StepperState[] = [
  { name: "on its first step", current: 0, width: "wide" },
  { name: "part way", current: 1, width: "wide" },
  {
    name: "returned to after reaching further",
    current: 1,
    reached: 3,
    width: "wide",
  },
  { name: "on its last step", current: 3, width: "wide" },
  { name: "complete", current: 3, complete: true, width: "wide" },
  {
    name: "given long labels",
    current: 1,
    steps: [
      "Your basket",
      "Delivery address and time",
      "Payment details",
      "Review and place the order",
    ],
    width: "wide",
  },
  {
    name: "given a label too long to fit",
    current: 1,
    steps: [
      "Cart",
      "Delivery address, time slot and instructions for the courier",
      "Pay",
      "Review",
    ],
    width: "wide",
  },
  { name: "narrow, part way", current: 1, width: "narrow" },
  { name: "narrow and complete", current: 3, complete: true, width: "narrow" },
  {
    name: "narrow, showing its position only",
    current: 1,
    width: "narrow",
    positionText: "position only",
  },
];

const widths = { wide: "w-[46rem]", narrow: "w-80" } as const;

for (const state of states) {
  test(`a stepper looks as designed when ${state.name}`, async () => {
    const screen = await render(
      <div
        className={`bg-stone-ground p-6 ${widths[state.width]}`}
        data-testid="stage"
      >
        <Stepper
          steps={state.steps ?? checkout}
          current={state.current}
          reached={state.reached}
          complete={state.complete}
          positionText={state.positionText}
        />
      </div>,
    );

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(`stepper-${state.name.replaceAll(/[ ,]+/g, "-")}`);
  });
}

for (const focused of [false, true]) {
  test(`a stepper that can go back looks as designed ${focused ? "with a done stop focused" : "at rest"}`, async () => {
    const screen = await render(
      <div
        className="pointer-events-none w-[46rem] bg-stone-ground p-6"
        data-testid="stage"
      >
        <Stepper steps={checkout} current={2} onReturn={() => undefined} />
      </div>,
    );
    if (focused) {
      await userEvent.tab();
    }

    await expect
      .element(screen.getByTestId("stage"))
      .toMatchScreenshot(
        `stepper-can-go-back-${focused ? "done-stop-focused" : "at-rest"}`,
      );
  });
}
