import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { setTokenOnRoot } from "../../../../tests/harness/host-token";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button, buttonVariants } from "../index";

test(
  "a button is reached with Tab and pressed with Enter or Space",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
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
  },
);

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

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/button.json",
  );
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

test("a host that sets only the ink edge changes a button's border and focus ring and leaves its words alone", async () => {
  const screen = await render(<Button>Back to cart</Button>);
  const button = screen.getByRole("button", { name: "Back to cart" }).element();
  const wordsAtRest = getComputedStyle(button).color;

  setTokenOnRoot("--color-ink-edge", "rgb(0, 0, 255)");
  await userEvent.tab();

  const look = getComputedStyle(button);

  expect(look.borderTopColor).toBe("rgb(0, 0, 255)");
  expect(look.boxShadow).toContain("rgb(0, 0, 255)");
  expect(look.color).toBe(wordsAtRest);
});

test("a host that sets only Sign Ink still changes a button's words, border and focus ring together", async () => {
  const screen = await render(<Button>Back to cart</Button>);
  const button = screen.getByRole("button", { name: "Back to cart" }).element();

  setTokenOnRoot("--color-sign-ink", "rgb(0, 0, 255)");
  await userEvent.tab();

  await expect
    .poll(() => getComputedStyle(button).color)
    .toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(button).borderTopColor).toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(button).boxShadow).toContain("rgb(0, 0, 255)");
});

test("a host that sets only the label on yellow changes the primary button's words and nothing else", async () => {
  const screen = await render(
    <>
      <Button variant="primary">Continue to payment</Button>
      <Button>Back to cart</Button>
    </>,
  );
  const primary = screen
    .getByRole("button", { name: "Continue to payment" })
    .element();
  const quiet = screen.getByRole("button", { name: "Back to cart" }).element();
  const fillAtRest = getComputedStyle(primary).backgroundColor;
  const borderAtRest = getComputedStyle(primary).borderTopColor;
  const quietWordsAtRest = getComputedStyle(quiet).color;

  setTokenOnRoot("--color-on-yellow", "rgb(0, 0, 255)");

  await expect
    .poll(() => getComputedStyle(primary).color)
    .toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(primary).backgroundColor).toBe(fillAtRest);
  expect(getComputedStyle(primary).borderTopColor).toBe(borderAtRest);
  expect(getComputedStyle(quiet).color).toBe(quietWordsAtRest);
});

test("a host that sets only the words on the ink edge changes a pressed button's words and nothing else", async () => {
  const screen = await render(<Button>Back to cart</Button>);
  const button = screen.getByRole("button", { name: "Back to cart" }).element();
  const wordsAtRest = getComputedStyle(button).color;
  const edge = getComputedStyle(button).borderTopColor;

  setTokenOnRoot("--color-on-ink-edge", "rgb(0, 0, 255)");

  expect(getComputedStyle(button).color).toBe(wordsAtRest);

  await userEvent.tab();
  await userEvent.keyboard("[Space>]");

  await expect
    .poll(() => getComputedStyle(button).color)
    .toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(button).backgroundColor).toBe(edge);
  expect(getComputedStyle(button).borderTopColor).toBe(edge);

  await userEvent.keyboard("[/Space]");
});

test("a host that sets only the label on red changes the destructive button's words and nothing else", async () => {
  const screen = await render(
    <>
      <Button variant="destructive">Delete address</Button>
      <Button>Cancel</Button>
    </>,
  );
  const destructive = screen
    .getByRole("button", { name: "Delete address" })
    .element();
  const quiet = screen.getByRole("button", { name: "Cancel" }).element();
  const fillAtRest = getComputedStyle(destructive).backgroundColor;
  const borderAtRest = getComputedStyle(destructive).borderTopColor;
  const quietFillAtRest = getComputedStyle(quiet).backgroundColor;

  setTokenOnRoot("--color-on-red", "rgb(0, 0, 255)");

  await expect
    .poll(() => getComputedStyle(destructive).color)
    .toBe("rgb(0, 0, 255)");
  expect(getComputedStyle(destructive).backgroundColor).toBe(fillAtRest);
  expect(getComputedStyle(destructive).borderTopColor).toBe(borderAtRest);
  expect(getComputedStyle(quiet).backgroundColor).toBe(quietFillAtRest);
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
    <div className="pointer-events-none">
      <Button variant="primary" forward>
        Continue to payment
      </Button>
    </div>,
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

function loadingMarkOf(button: Element) {
  return button.querySelector("[data-loading-mark]");
}

test("a loading primary keeps its resting fill and shows a mark segment along its bottom", async () => {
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
  const mark = loadingMarkOf(loading);

  expect(getComputedStyle(loading).backgroundColor).toBe(
    getComputedStyle(resting).backgroundColor,
  );
  expect(mark?.closest("[aria-hidden='true']")).not.toBeNull();
  await expect
    .poll(() => mark?.getAnimations({ subtree: true }).length ?? 0)
    .toBeGreaterThan(0);
});

function placeAndSizeOf(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect();

  return { left, top, width, height };
}

async function renderLoadingWithReducedMotion() {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(
    <Button variant="primary" loading>
      Placing order
    </Button>,
  );
  const mark = loadingMarkOf(
    screen.getByRole("button", { name: "Placing order" }).element(),
  );
  const segment = mark?.firstElementChild;
  if (!mark || !segment) {
    throw new Error("The loading button has no mark.");
  }

  return { mark, segment };
}

function isWithinAPixel(one: number, other: number) {
  return Math.abs(one - other) <= 1;
}

test("a loading button's mark is a third of its groove, held in the middle, and keeps its place and size when motion is reduced", async () => {
  const { mark, segment } = await renderLoadingWithReducedMotion();
  const groove = placeAndSizeOf(mark);
  const atFirst = placeAndSizeOf(segment);

  await new Promise((resolve) => setTimeout(resolve, 500));

  expect(placeAndSizeOf(segment)).toEqual(atFirst);
  expect(isWithinAPixel(atFirst.width, groove.width / 3)).toBe(true);
  expect(
    isWithinAPixel(
      atFirst.left + atFirst.width / 2,
      groove.left + groove.width / 2,
    ),
  ).toBe(true);
});

test("a loading button's groove is drawn the same when motion is reduced as when the mark travels", async () => {
  const { mark } = await renderLoadingWithReducedMotion();
  const underReducedMotion = getComputedStyle(mark).backgroundColor;

  await commands.emulateMotionPreference("no-preference");

  expect(underReducedMotion).toMatch(/\/ 0\.25\)$/);
  expect(getComputedStyle(mark).backgroundColor).toBe(underReducedMotion);
});

function propertiesAnimatedIn(mark: Element) {
  return new Set(
    mark
      .getAnimations({ subtree: true })
      .flatMap((animation) =>
        animation.effect instanceof KeyframeEffect
          ? animation.effect
              .getKeyframes()
              .flatMap((keyframe) =>
                Object.keys(keyframe).filter(
                  (key) =>
                    ![
                      "offset",
                      "easing",
                      "composite",
                      "computedOffset",
                    ].includes(key),
                ),
              )
          : [],
      ),
  );
}

test("a loading button's mark fades in and out while its groove does not when motion is reduced", async () => {
  const { mark } = await renderLoadingWithReducedMotion();

  expect(propertiesAnimatedIn(mark)).toEqual(new Set(["opacity"]));
  expect(mark.getAnimations()).toEqual([]);
});

test(
  "a button given a link renders as that link, announced as a link and followed with Enter",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const consoleError = vi.spyOn(console, "error");
    const screen = await render(
      <Button variant="primary" render={<a href="#placed" />}>
        Get started
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Get started" });

    await expect.element(link).toBeVisible();
    await expect.element(link).toHaveAttribute("href", "#placed");
    await expect.element(link).not.toHaveAttribute("type");
    expect(getComputedStyle(link.element()).textDecorationLine).toBe("none");
    expect(screen.container.querySelector("button")).toBeNull();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();

    await userEvent.tab();
    await expect.element(link).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    expect(window.location.hash).toBe("#placed");
  },
);

test("a button rendered as a link carries the forward arrow, which assistive technology does not read", async () => {
  const screen = await render(
    <Button variant="primary" forward render={<a href="#placed" />}>
      Get started
    </Button>,
  );

  const link = screen.getByRole("link", { name: "Get started" });

  expect(
    link
      .element()
      .querySelector("[data-forward-arrow]")
      ?.getAttribute("aria-hidden"),
  ).toBe("true");
});

test("a link-style button sits at the height of its text, so it reads inside a sentence", async () => {
  const screen = await render(
    <p>
      Didn&apos;t get it? <Button variant="link">Resend code</Button>
    </p>,
  );

  const height = screen
    .getByRole("button", { name: "Resend code" })
    .element()
    .getBoundingClientRect().height;

  expect(height).toBeGreaterThanOrEqual(24);
  expect(height).toBeLessThan(32);
});

test("a loading link-style button draws its loading mark in place of its underline", async () => {
  const screen = await render(
    <Button variant="link" loading>
      Sending code
    </Button>,
  );

  const button = screen.getByRole("button", { name: "Sending code" }).element();
  const style = getComputedStyle(button);
  const textWidth =
    button.getBoundingClientRect().width -
    Number.parseFloat(style.paddingLeft) -
    Number.parseFloat(style.paddingRight);

  expect(style.textDecorationLine).toBe("none");
  expect(loadingMarkOf(button)?.getBoundingClientRect().width).toBeCloseTo(
    textWidth,
    0,
  );
});

test("a loading link-style button's mark is a third as wide as its underline was when motion is reduced", async () => {
  await commands.emulateMotionPreference("reduce");

  const screen = await render(
    <>
      <Button variant="link">Send code</Button>
      <Button variant="link" loading>
        Send code
      </Button>
    </>,
  );
  const [atRest, loading] = screen
    .getByRole("button", { name: "Send code" })
    .elements();

  if (!atRest || !loading) {
    throw new Error("The two link buttons were not drawn.");
  }

  const style = getComputedStyle(atRest);
  const underlineWidth =
    atRest.getBoundingClientRect().width -
    Number.parseFloat(style.paddingLeft) -
    Number.parseFloat(style.paddingRight);
  const segmentWidth =
    loadingMarkOf(loading)?.firstElementChild?.getBoundingClientRect().width ??
    Number.NaN;

  expect(isWithinAPixel(segmentWidth, underlineWidth / 3)).toBe(true);
});

test("a disabled link-style button loses its underline", async () => {
  const screen = await render(
    <Button variant="link" disabled>
      Show more
    </Button>,
  );

  expect(
    getComputedStyle(
      screen.getByRole("button", { name: "Show more" }).element(),
    ).textDecorationLine,
  ).toBe("none");
});
