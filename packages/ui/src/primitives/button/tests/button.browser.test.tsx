import { useState } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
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
