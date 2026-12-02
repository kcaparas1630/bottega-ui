import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Button, buttonVariants } from "../index";

test("a button is reached with Tab and pressed with Enter or Space", async () => {
  const press = vi.fn();
  const screen = await render(
    <Button onClick={press}>Continue to payment</Button>,
  );

  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Continue to payment" }))
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard(" ");

  expect(press).toHaveBeenCalledTimes(2);
});

test("a disabled button is skipped by Tab and cannot be pressed", async () => {
  const press = vi.fn();
  const screen = await render(
    <>
      <Button disabled onClick={press}>
        Place order
      </Button>
      <Button>Back to cart</Button>
    </>,
  );

  await userEvent.tab();
  await expect
    .element(screen.getByRole("button", { name: "Back to cart" }))
    .toHaveFocus();
  await screen
    .getByRole("button", { name: "Place order" })
    .click({ force: true });

  expect(press).not.toHaveBeenCalled();
});

function OrderButton({ onPlace }: { onPlace: () => void }) {
  const [placing, setPlacing] = useState(false);

  return (
    <Button
      variant="primary"
      loading={placing}
      onClick={() => {
        onPlace();
        setPlacing(true);
      }}
    >
      Place order
    </Button>
  );
}

test("a button that starts loading on its first press keeps its name, is announced as busy, and ignores the second press", async () => {
  const place = vi.fn();
  const screen = await render(<OrderButton onPlace={place} />);
  const button = screen.getByRole("button", { name: "Place order" });

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await expect.element(button).toHaveAttribute("aria-busy", "true");
  await expect.element(button).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await button.click({ force: true });

  expect(place).toHaveBeenCalledTimes(1);
});

test("every variant and state of the button passes an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const screen = await render(
    <div className="flex flex-col items-start gap-3 bg-stone-ground p-6">
      {buttonVariants.map((variant) => (
        <div key={variant} className="flex gap-3">
          <Button variant={variant}>Continue to payment</Button>
          <Button variant={variant} disabled>
            Place order
          </Button>
          <Button variant={variant} loading>
            Saving
          </Button>
        </div>
      ))}
    </div>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);
});

function luminanceOf(colour: string) {
  const [red = 0, green = 0, blue = 0] = (
    colour.match(/\d+(\.\d+)?/g) ?? []
  ).map(Number);
  const linear = (channel: number) => {
    const share = channel / 255;

    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

test("a hovered quiet button visibly changes from rest yet stays lighter than the primary action beside it", async () => {
  const screen = await render(
    <div className="flex gap-3 bg-stone-ground p-6">
      <Button>Back to cart</Button>
      <Button variant="primary">Continue to payment</Button>
    </div>,
  );
  const quiet = screen.getByRole("button", { name: "Back to cart" });
  const primary = screen.getByRole("button", { name: "Continue to payment" });

  const atRest = getComputedStyle(quiet.element()).backgroundColor;

  await userEvent.hover(quiet);
  await expect.poll(() => quiet.element().matches(":hover")).toBe(true);
  await expect.poll(() => quiet.element().getAnimations().length).toBe(0);

  const hovered = getComputedStyle(quiet.element()).backgroundColor;

  expect(hovered).not.toBe(atRest);
  expect(luminanceOf(hovered)).toBeGreaterThan(
    luminanceOf(getComputedStyle(primary.element()).backgroundColor),
  );
});

afterEach(async () => {
  await commands.emulateMotionPreference("no-preference");
});

function arrowOf(button: Element) {
  const arrow = button.querySelector("[data-forward-arrow]");
  if (!arrow) {
    throw new Error("The forward button has no arrow.");
  }

  return arrow;
}

function leftEdgeOf(element: Element) {
  return element.getBoundingClientRect().left;
}

test("a forward button carries an arrow that assistive technology does not read, and that departs when hovered", async () => {
  const screen = await render(
    <Button variant="primary" forward>
      Continue to payment
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Continue to payment" });
  const arrow = arrowOf(button.element());

  await document.fonts.ready;
  const atRest = leftEdgeOf(arrow);

  expect(arrow.closest("[aria-hidden='true']")).not.toBeNull();

  await userEvent.hover(button);
  await expect.poll(() => leftEdgeOf(arrow) - atRest).toBe(3);
});

test("a forward button's arrow stays still when motion is reduced", async () => {
  await commands.emulateMotionPreference("reduce");
  const screen = await render(
    <Button variant="primary" forward>
      Continue to payment
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Continue to payment" });
  const arrow = arrowOf(button.element());
  await document.fonts.ready;
  const atRest = leftEdgeOf(arrow);

  await userEvent.hover(button);
  await new Promise((resolve) => setTimeout(resolve, 300));

  expect(leftEdgeOf(arrow)).toBe(atRest);
});

test("a forward button's arrow departs while the button is held down with the keyboard", async () => {
  const screen = await render(
    <Button variant="primary" forward>
      Continue to payment
    </Button>,
  );
  const arrow = arrowOf(screen.getByRole("button").element());
  await document.fonts.ready;
  const atRest = leftEdgeOf(arrow);

  await userEvent.tab();
  await userEvent.keyboard("[Space>]");
  await expect.poll(() => leftEdgeOf(arrow) - atRest).toBe(3);
  await userEvent.keyboard("[/Space]");
});

test("a disabled forward button's arrow stays still when hovered", async () => {
  const screen = await render(
    <Button variant="primary" forward disabled>
      Continue to payment
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Continue to payment" });
  const arrow = arrowOf(button.element());
  await document.fonts.ready;
  const atRest = leftEdgeOf(arrow);

  await userEvent.hover(button, { force: true });
  await new Promise((resolve) => setTimeout(resolve, 300));

  expect(leftEdgeOf(arrow)).toBe(atRest);
});

function loadingLineOf(button: Element) {
  return button.querySelector("[data-loading-line]");
}

test("a loading primary keeps its resting fill and shows a line travelling along its bottom", async () => {
  const screen = await render(
    <div className="flex gap-3">
      <Button variant="primary">Continue to payment</Button>
      <Button variant="primary" loading>
        Placing order
      </Button>
    </div>,
  );
  const resting = screen
    .getByRole("button", { name: "Continue to payment" })
    .element();
  const loading = screen
    .getByRole("button", { name: "Placing order" })
    .element();
  const line = loadingLineOf(loading);

  expect(getComputedStyle(loading).backgroundColor).toBe(
    getComputedStyle(resting).backgroundColor,
  );
  expect(line?.closest("[aria-hidden='true']")).not.toBeNull();
  expect(line?.getAnimations({ subtree: true }).length ?? 0).toBeGreaterThan(0);
});

test("a loading button's line holds still, part way along, when motion is reduced", async () => {
  await commands.emulateMotionPreference("reduce");
  const screen = await render(
    <Button variant="primary" loading>
      Placing order
    </Button>,
  );
  const loading = screen
    .getByRole("button", { name: "Placing order" })
    .element();
  const line = loadingLineOf(loading);
  const travelling = line?.firstElementChild;

  expect(line?.getAnimations({ subtree: true })).toEqual([]);
  const travelledWidth = travelling?.getBoundingClientRect().width ?? 0;
  const lineWidth = line?.getBoundingClientRect().width ?? 0;

  expect(travelledWidth).toBeGreaterThan(0);
  expect(travelledWidth).toBeLessThan(lineWidth);
  await commands.emulateMotionPreference("no-preference");
});
