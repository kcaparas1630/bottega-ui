import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Stepper } from "../index";

const checkout = ["Cart", "Delivery", "Payment", "Review"];

type StepperState = {
  name: string;
  current: number;
  complete?: boolean;
  steps?: string[];
  width: "wide" | "narrow";
  positionText?: "step and position" | "position only";
};

const states: StepperState[] = [
  { name: "on its first step", current: 0, width: "wide" },
  { name: "part way", current: 1, width: "wide" },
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
