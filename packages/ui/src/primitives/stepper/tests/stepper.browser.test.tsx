import { useState } from "react";
import { afterEach, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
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
  for (
    let ancestor: Element | null = element;
    ancestor;
    ancestor = ancestor.parentElement
  ) {
    if (
      getComputedStyle(ancestor).display === "none" ||
      isClippedAway(ancestor)
    ) {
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
        current={1}
        reached={3}
        onReturn={() => undefined}
        label="Checkout, returned to after reaching further"
      />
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

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/stepper.json",
  );
});

test(
  "a stepper adds no stops to the Tab order",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const { Button } = await import("../../button");
    const screen = await render(
      <>
        <Button>Back to cart</Button>
        <Stepper steps={checkout} current={1} />
        <Button>Continue to payment</Button>
      </>,
    );

    await userEvent.tab();
    await userEvent.tab();

    await expect
      .element(screen.getByRole("button", { name: "Continue to payment" }))
      .toHaveFocus();
  },
);

function travelTimeOf(container: Element) {
  const travel = container
    .getAnimations({ subtree: true })
    .find(
      (animation) =>
        animation instanceof CSSTransition &&
        animation.transitionProperty === "clip-path",
    );

  return Number(travel?.effect?.getTiming().duration ?? 0);
}

test("going back to an earlier step returns the line quicker than it travelled forward", async () => {
  const screen = await render(<Stepper steps={checkout} current={1} />);

  await afterThePageHasPainted();
  await screen.rerender(<Stepper steps={checkout} current={2} />);

  const forwardTime = travelTimeOf(screen.container);

  await expect
    .poll(() => travelTimeOf(screen.container), { timeout: 2000 })
    .toBe(0);

  await screen.rerender(<Stepper steps={checkout} current={1} />);

  const backTime = travelTimeOf(screen.container);

  expect(forwardTime).toBeGreaterThan(0);
  expect(backTime).toBeGreaterThan(0);
  expect(backTime).toBeLessThan(forwardTime);
  expect(runningMotion(screen.container)).not.toContain("stop-arrive");
});

test("a stepper that comes back to the step it started on still sends that stop arriving", async () => {
  const screen = await render(<Stepper steps={checkout} current={1} />);

  await afterThePageHasPainted();
  await screen.rerender(<Stepper steps={checkout} current={0} />);
  await afterThePageHasPainted();

  await screen.rerender(<Stepper steps={checkout} current={1} />);

  expect(runningMotion(screen.container)).toContain("stop-arrive");
});

test("a stepper speaks the language it is given for its statuses and its position", async () => {
  const screen = await render(
    <div className="w-80">
      <Stepper
        steps={["Cesta", "Entrega", "Pago", "Revisión"]}
        current={1}
        label="Progreso"
        statusNames={{
          done: "Hecho",
          current: "En curso",
          next: "Siguiente",
          later: "Después",
        }}
        positionName={(position, total) =>
          `Paso ${String(position)} de ${String(total)}`
        }
      />
    </div>,
  );
  const stopTexts = screen
    .getByRole("list", { name: "Progreso" })
    .getByRole("listitem")
    .elements()
    .map((stop) => stop.textContent);

  expect(stopTexts[0]).toContain("Hecho");
  expect(stopTexts[1]).toContain("En curso");
  expect(stopTexts[2]).toContain("Siguiente");
  expect(stopTexts[3]).toContain("Después");
  expect(isOnScreen(screen.getByText("Paso 2 de 4").element())).toBe(true);
});

const longCheckout = [
  "Cart",
  "Delivery address, time slot and instructions for the courier",
  "Pay",
  "Review",
];

function lineCountOf(element: Element) {
  const lineHeight = Number.parseFloat(getComputedStyle(element).lineHeight);

  return Math.round(element.getBoundingClientRect().height / lineHeight);
}

function isCutShort(element: Element) {
  return element.scrollHeight > element.clientHeight + 1;
}

function labelOfStop(
  screen: Awaited<ReturnType<typeof render>>,
  position: number,
  label: string,
) {
  return screen.getByRole("listitem").nth(position).getByText(label).element();
}

test("a stop label that does not fit on one line wraps onto a second line instead of being cut", async () => {
  const steps = ["Cart", "Delivery address and time slot", "Pay", "Review"];
  const screen = await render(
    <div className="w-[46rem]">
      <Stepper steps={steps} current={1} />
    </div>,
  );
  const label = labelOfStop(screen, 1, "Delivery address and time slot");

  expect(lineCountOf(label)).toBe(2);
  expect(isCutShort(label)).toBe(false);
});

test("a stop label too long for two lines is cut after the second, with its full text still available", async () => {
  const screen = await render(
    <div className="w-[46rem]">
      <Stepper steps={longCheckout} current={1} />
    </div>,
  );
  const label = labelOfStop(screen, 1, longCheckout[1] ?? "");

  expect(lineCountOf(label)).toBe(2);
  expect(isCutShort(label)).toBe(true);
  expect(label.getAttribute("title")).toBe(longCheckout[1]);
  expect(screen.getByRole("listitem").nth(1).element().textContent).toContain(
    longCheckout[1],
  );
});

test("stops are spaced by their labels, so a longer label gets a wider share of the line", async () => {
  const screen = await render(
    <div className="w-[46rem]">
      <Stepper
        steps={["Cart", "Delivery address", "Pay", "Review"]}
        current={1}
      />
    </div>,
  );
  const stops = screen.getByRole("listitem").elements();
  const widthOf = (index: number) =>
    stops[index]?.getBoundingClientRect().width ?? 0;

  expect(widthOf(1)).toBeGreaterThan(widthOf(0));
  expect(widthOf(1)).toBeGreaterThan(widthOf(2));
});

test("a stepper says nothing when it first appears, then announces the new step and its position when the step changes", async () => {
  const screen = await render(<Stepper steps={checkout} current={1} />);
  const announcement = screen.getByRole("status");

  await expect.element(announcement).toBeInTheDocument();
  expect(announcement.element().textContent).toBe("");

  await screen.rerender(<Stepper steps={checkout} current={2} />);

  await expect
    .poll(() => announcement.element().textContent)
    .toBe("Payment, step 3 of 4");
  expect(isOnScreen(announcement.element())).toBe(false);
});

test("a stepper announces a step change in the language and word order it is given", async () => {
  const spanish = ["Cesta", "Entrega", "Pago", "Revisión"];
  const announcementName = (label: string, position: number, total: number) =>
    `Paso ${String(position)} de ${String(total)}: ${label}`;
  const screen = await render(
    <Stepper steps={spanish} current={1} announcementName={announcementName} />,
  );

  await screen.rerender(
    <Stepper steps={spanish} current={2} announcementName={announcementName} />,
  );

  await expect
    .poll(() => screen.getByRole("status").element().textContent)
    .toBe("Paso 3 de 4: Pago");
});

test("the behaviour layer keeps the announcement out of sight even when no styles are given", async () => {
  const { StepperBehaviour } = await import("bottega-ui/behaviour");
  const screen = await render(
    <StepperBehaviour steps={checkout} current={1} />,
  );

  await screen.rerender(<StepperBehaviour steps={checkout} current={2} />);

  expect(isOnScreen(screen.getByRole("status").element())).toBe(false);
});

test("a completed stepper in a narrow space says its steps are done instead of naming the last step", async () => {
  const screen = await render(
    <div className="w-80">
      <Stepper steps={checkout} current={3} complete />
    </div>,
  );

  expect(isOnScreen(screen.getByText("All 4 steps done").element())).toBe(true);
  expect(screen.container.textContent).not.toContain("Step 4 of 4");
});

test("completing the last step is announced, in the language the stepper is given", async () => {
  const screen = await render(<Stepper steps={checkout} current={3} />);

  await screen.rerender(<Stepper steps={checkout} current={3} complete />);
  await expect
    .poll(() => screen.getByRole("status").element().textContent)
    .toBe("All 4 steps done");

  await screen.rerender(
    <Stepper
      steps={checkout}
      current={3}
      complete
      completeName={(total) => `Los ${String(total)} pasos están hechos`}
    />,
  );
  await expect
    .poll(() => screen.getByRole("status").element().textContent)
    .toBe("Los 4 pasos están hechos");
});

test("a narrow stepper can show only its position when the page heading already names the step", async () => {
  const screen = await render(
    <div className="w-80">
      <Stepper steps={checkout} current={1} positionText="position only" />
    </div>,
  );
  const deliveryOnScreen = screen
    .getByText("Delivery", { exact: true })
    .elements()
    .filter((element) => isOnScreen(element));

  expect(isOnScreen(screen.getByText("Step 2 of 4").element())).toBe(true);
  expect(deliveryOnScreen).toHaveLength(0);
});

test("completing from an earlier step announces that the steps are done, not the last step", async () => {
  const screen = await render(<Stepper steps={checkout} current={1} />);

  await screen.rerender(<Stepper steps={checkout} current={1} complete />);

  await expect
    .poll(() => screen.getByRole("status").element().textContent)
    .toBe("All 4 steps done");
});

test("a stepper without a way to go back has no buttons", async () => {
  const screen = await render(<Stepper steps={checkout} current={2} />);

  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
});

test("a stepper that can return makes each done stop a button named first with what it shows, then where it goes, and leaves the others plain", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={2} onReturn={() => undefined} />,
  );

  expect(screen.container.querySelectorAll("button")).toHaveLength(2);
  await expect
    .element(
      screen.getByRole("button", { name: "Cart, Done, return to this step" }),
    )
    .toBeInTheDocument();
  await expect
    .element(
      screen.getByRole("button", {
        name: "Delivery, Done, return to this step",
      }),
    )
    .toBeInTheDocument();
});

test(
  "a done stop goes back to its step when pressed with Enter or Space",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const chosen: number[] = [];

    await render(
      <Stepper
        steps={checkout}
        current={2}
        onReturn={(index) => chosen.push(index)}
      />,
    );

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await userEvent.keyboard(" ");

    expect(chosen).toEqual([0, 1]);
  },
);

function GoingBackCheckout() {
  const [current, setCurrent] = useState(2);

  return <Stepper steps={checkout} current={current} onReturn={setCurrent} />;
}

test(
  "going back keeps keyboard focus on the stepper instead of dropping it",
  { meta: { criteria: ["2.4.3"] } },
  async () => {
    const screen = await render(<GoingBackCheckout />);

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    await expect
      .poll(() =>
        screen
          .getByRole("list", { name: "Progress" })
          .element()
          .contains(document.activeElement),
      )
      .toBe(true);
  },
);

test("a completed stepper offers no way back", async () => {
  const screen = await render(
    <Stepper
      steps={checkout}
      current={3}
      complete
      onReturn={() => undefined}
    />,
  );

  expect(screen.container.querySelectorAll("button")).toHaveLength(0);
});

test("a stepper can name its way back in another language and word order", async () => {
  const screen = await render(
    <Stepper
      steps={["Cesta", "Entrega", "Pago", "Revisión"]}
      current={1}
      statusNames={{ done: "Hecho" }}
      onReturn={() => undefined}
      returnName={(label, status) => `${label}, ${status}, volver a este paso`}
    />,
  );

  await expect
    .element(
      screen.getByRole("button", { name: "Cesta, Hecho, volver a este paso" }),
    )
    .toBeInTheDocument();
});

test("a done stop's button name starts with the label and status it shows, so it can be spoken as seen", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={1} onReturn={() => undefined} />,
  );
  const button = screen.getByRole("button").element();
  const label = button.querySelector("[title]")?.textContent ?? "";
  const status = button.querySelector("[title] + span")?.textContent ?? "";

  expect([label, status]).toEqual(["Cart", "Done"]);
  expect(button.getAttribute("aria-label")).toMatch(/^Cart, Done, /);
});

function stopStates(container: Element) {
  return [...container.querySelectorAll("li")].map((stop) => ({
    state: stop.getAttribute("data-state"),
    status: stop.textContent.replace(
      /^.*?(Done|In progress|Next|Later)$/,
      "$1",
    ),
  }));
}

test("a stepper that remembers how far it reached keeps the stops between there and the current one done, and calls the first stop ahead next", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={1} reached={3} />,
  );

  expect(stopStates(screen.container)).toEqual([
    { state: "done", status: "Done" },
    { state: "current", status: "In progress" },
    { state: "done", status: "Done" },
    { state: "ahead", status: "Next" },
  ]);
});

test("a done stop ahead of the current one can be returned to, while the reached stop itself cannot", async () => {
  const chosen: number[] = [];
  const screen = await render(
    <Stepper
      steps={checkout}
      current={1}
      reached={3}
      onReturn={(index) => chosen.push(index)}
    />,
  );

  await screen
    .getByRole("button", { name: "Payment, Done, return to this step" })
    .click();

  expect(screen.container.querySelectorAll("button")).toHaveLength(2);
  expect(chosen).toEqual([2]);
});

test("the line is travelled only up to the current stop, even when stops ahead are done", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={1} reached={3} />,
  );
  const travelled = [...screen.container.querySelectorAll("li")].map(
    (stop) =>
      stop.querySelector("[data-travelled]") !== null ||
      stop.querySelector("[aria-hidden] > span") === null,
  );

  expect(travelled).toEqual([true, false, false, true]);
});

test("a reached stop behind the current one is ignored", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={2} reached={0} />,
  );

  expect(stopStates(screen.container).map((stop) => stop.state)).toEqual([
    "done",
    "done",
    "current",
    "ahead",
  ]);
});

test("hovering a done stop that can be returned to deepens its mark and underlines its label, with no box drawn behind it", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={1} onReturn={() => undefined} />,
  );
  const button = screen.getByRole("button");
  const mark = button.element().querySelector("[aria-hidden='true']");
  const label = button.element().querySelector("[title]");
  if (!mark || !label) {
    throw new Error("The done stop has no mark or label.");
  }

  const markAtRest = getComputedStyle(mark).backgroundColor;

  await userEvent.hover(button);
  await expect.poll(() => button.element().matches(":hover")).toBe(true);
  await expect
    .poll(() => button.element().getAnimations({ subtree: true }).length)
    .toBe(0);

  expect(getComputedStyle(button.element()).backgroundColor).toBe(
    "rgba(0, 0, 0, 0)",
  );
  expect(getComputedStyle(label).textDecorationLine).toBe("underline");
  expect(getComputedStyle(mark).backgroundColor).not.toBe(markAtRest);
});

test("a done stop's name contains its visible text as axe reads it", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <Stepper steps={checkout} current={2} onReturn={() => undefined} />,
  );

  const results = await axe.run(screen.container, {
    runOnly: ["label-content-name-mismatch"],
    rules: { "label-content-name-mismatch": { enabled: true } },
  });

  expect(results.violations).toEqual([]);
});

test("a done stop ahead of the current one is outlined, so yellow stays behind the person", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={1} reached={3} />,
  );
  const marks = [...screen.container.querySelectorAll("li")].map((stop) =>
    stop.querySelector("[aria-hidden='true']:not(:has(> span))"),
  );
  const fillOf = (index: number) => {
    const mark = marks[index];
    if (!mark) {
      throw new Error("The stop has no mark.");
    }

    return getComputedStyle(mark).backgroundColor;
  };

  expect(fillOf(2)).not.toBe(fillOf(0));
  expect(fillOf(2)).toBe(fillOf(3));
  expect(marks[2]?.querySelector("svg")).not.toBeNull();
});

function doneMarkColours(container: Element) {
  return [...container.querySelectorAll("li[data-state='done'] svg")].map(
    (doneMark) => getComputedStyle(doneMark).color,
  );
}

test("a host that sets only the label on yellow changes the done mark on a yellow stop, and leaves the one on a white stop ahead of the current step in ink", async () => {
  const screen = await render(
    <Stepper steps={checkout} current={1} reached={3} />,
  );
  const [, inkAtRest] = doneMarkColours(screen.container);

  setTokenOnRoot("--color-on-yellow", "rgb(0, 0, 255)");

  expect(doneMarkColours(screen.container)).toEqual([
    "rgb(0, 0, 255)",
    inkAtRest,
  ]);
});
