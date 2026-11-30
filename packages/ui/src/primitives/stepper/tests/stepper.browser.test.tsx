import { afterEach, expect, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Stepper } from "../index";

const checkout = ["Cart", "Delivery", "Payment", "Review"];

test("a stepper reads as an ordered list with exactly one current step", async () => {
  const screen = await render(<Stepper steps={checkout} current={1} />);
  const list = screen.getByRole("list", { name: "Progress" });
  const stops = list.getByRole("listitem");

  expect(list.element().tagName).toBe("OL");
  expect(stops.elements()).toHaveLength(4);
  expect(
    stops
      .elements()
      .filter((stop) => stop.getAttribute("aria-current") === "step"),
  ).toHaveLength(1);
  await expect.element(stops.nth(1)).toHaveAttribute("aria-current", "step");
});

test("each stop of a stepper announces its label and whether it is done, in progress, next or later", async () => {
  const screen = await render(<Stepper steps={checkout} current={1} />);
  const stopTexts = screen
    .getByRole("listitem")
    .elements()
    .map((stop) => stop.textContent);

  expect(stopTexts[0]).toContain("Cart");
  expect(stopTexts[0]).toContain("Done");
  expect(stopTexts[1]).toContain("Delivery");
  expect(stopTexts[1]).toContain("In progress");
  expect(stopTexts[2]).toContain("Payment");
  expect(stopTexts[2]).toContain("Next");
  expect(stopTexts[3]).toContain("Review");
  expect(stopTexts[3]).toContain("Later");
});

function isClippedAway(element: Element) {
  const box = element.getBoundingClientRect();
  const clipsItsContent = getComputedStyle(element).overflow === "hidden";

  return (box.width <= 1 || box.height <= 1) && clipsItsContent;
}

function isOnScreen(element: Element) {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (getComputedStyle(node).display === "none" || isClippedAway(node)) {
      return false;
    }
  }

  return true;
}

test("a stepper in a narrow space hides its stop labels from sight but not from assistive technology, and shows the current step and its position", async () => {
  const screen = await render(
    <div className="w-80">
      <Stepper steps={checkout} current={1} />
    </div>,
  );

  expect(
    screen.getByRole("list", { name: "Progress" }).element().textContent,
  ).toContain("Payment");
  expect(isOnScreen(screen.getByText("Payment").element())).toBe(false);
  expect(isOnScreen(screen.getByText("Step 2 of 4").element())).toBe(true);
});

test("a stepper with room for its labels shows every label and no position line", async () => {
  const screen = await render(
    <div className="w-[48rem]">
      <Stepper steps={checkout} current={1} />
    </div>,
  );

  expect(isOnScreen(screen.getByText("Payment").element())).toBe(true);
  expect(isOnScreen(screen.getByText("Step 2 of 4").element())).toBe(false);
});

function runningMotion(container: Element) {
  return container.getAnimations({ subtree: true }).map((animation) => {
    if (animation instanceof CSSTransition) {
      return animation.transitionProperty;
    }

    return animation instanceof CSSAnimation
      ? animation.animationName
      : "other";
  });
}

async function afterThePageHasPainted() {
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await new Promise((resolve) => requestAnimationFrame(resolve));
}

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

test("moving to the next step sends the line travelling and the next stop arriving", async () => {
  const screen = await render(<Stepper steps={checkout} current={1} />);
  await afterThePageHasPainted();

  await screen.rerender(<Stepper steps={checkout} current={2} />);

  await expect
    .poll(() => runningMotion(screen.container))
    .toContain("clip-path");
  expect(runningMotion(screen.container)).toContain("stop-arrive");
});

test("moving to the next step with reduced motion changes the stepper at once, with nothing animating", async () => {
  await commands.emulateMotionPreference("reduce");
  const screen = await render(<Stepper steps={checkout} current={1} />);
  await afterThePageHasPainted();

  await screen.rerender(<Stepper steps={checkout} current={2} />);

  await expect
    .element(screen.getByRole("listitem").nth(2))
    .toHaveAttribute("aria-current", "step");
  expect(runningMotion(screen.container)).toEqual([]);
});

test("a stepper shown for the first time does not animate", async () => {
  const screen = await render(<Stepper steps={checkout} current={2} />);

  expect(runningMotion(screen.container)).toEqual([]);
});

test("every state of the stepper passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="grid gap-8 bg-stone-ground p-6">
      <Stepper steps={checkout} current={0} label="Checkout, first step" />
      <Stepper steps={checkout} current={2} label="Checkout, part way" />
      <Stepper
        steps={checkout}
        current={3}
        complete
        label="Checkout, complete"
      />
      <div className="w-80">
        <Stepper steps={checkout} current={1} label="Checkout, narrow" />
      </div>
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);
});
