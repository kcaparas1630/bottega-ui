import { afterEach, expect, test, vi } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { Button } from "../../button";
import { ToastProvider, useToast, type ToastOptions } from "../index";

afterEach(async () => {
  vi.useRealTimers();
  await commands.emulateMotionPreference("no-preference");
  await page.viewport(1280, 800);
});

function Announce({ toasts }: { toasts: ToastOptions[] }) {
  const toast = useToast();

  return (
    <Button
      onClick={() => {
        for (const options of toasts) {
          toast.add(options);
        }
      }}
    >
      Announce
    </Button>
  );
}

async function show(...toasts: ToastOptions[]) {
  const screen = await render(
    <ToastProvider>
      <main className="p-6">
        <Announce toasts={toasts} />
      </main>
    </ToastProvider>,
  );

  await screen.getByRole("button", { name: "Announce" }).click();

  return screen;
}

function toastBox(title: string) {
  const found = [...document.querySelectorAll("[data-toast]")].find((toast) =>
    toast.textContent.includes(title),
  );

  if (found === undefined) {
    throw new Error(`No toast reads ${title}.`);
  }

  return found.getBoundingClientRect();
}

test("a toast shows its title and description at the bottom centre of a narrow screen", async () => {
  await page.viewport(390, 700);

  const screen = await show({
    title: "Order cancelled",
    description: "#2041 won't ship.",
  });

  await expect.element(screen.getByText("Order cancelled")).toBeVisible();
  await expect.element(screen.getByText("#2041 won't ship.")).toBeVisible();

  const box = toastBox("Order cancelled");

  expect(Math.abs(box.left + box.width / 2 - 195)).toBeLessThanOrEqual(1);
  expect(700 - box.bottom).toBeLessThanOrEqual(16);
});

test("a toast sits at the bottom right of a wide screen", async () => {
  await show({ title: "Address saved" });

  await expect
    .poll(() => toastBox("Address saved").right)
    .toBeGreaterThan(1200);
  expect(1280 - toastBox("Address saved").right).toBeLessThanOrEqual(24);
  expect(800 - toastBox("Address saved").bottom).toBeLessThanOrEqual(24);
});

test("a plain toast leaves after 5 seconds, one with an action after 10, and an error stays", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });

  const screen = await show(
    { title: "Address saved" },
    { title: "Order cancelled", action: { label: "Undo", onClick: () => {} } },
    { title: "Couldn't save address", type: "error" },
  );

  await expect.element(screen.getByText("Address saved")).toBeVisible();

  await vi.advanceTimersByTimeAsync(5500);
  await expect
    .element(screen.getByText("Address saved"))
    .not.toBeInTheDocument();
  await expect.element(screen.getByText("Order cancelled")).toBeVisible();

  await vi.advanceTimersByTimeAsync(5000);
  await expect
    .element(screen.getByText("Order cancelled"))
    .not.toBeInTheDocument();

  await vi.advanceTimersByTimeAsync(60000);
  await expect
    .element(
      screen
        .getByRole("region")
        .getByText("Couldn't save address", { exact: false }),
    )
    .toBeVisible();
});

test("a toast stays while the pointer rests on it and leaves once the pointer moves away", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });

  const screen = await show({ title: "Address saved" });

  await userEvent.hover(screen.getByText("Address saved"));
  await vi.advanceTimersByTimeAsync(8000);

  await expect.element(screen.getByText("Address saved")).toBeVisible();

  await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
  await vi.advanceTimersByTimeAsync(6000);

  await expect
    .element(screen.getByText("Address saved"))
    .not.toBeInTheDocument();
});

test(
  "an action runs and closes its toast, and the close button closes one too",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    let undone = 0;
    const screen = await show(
      {
        title: "Order cancelled",
        action: {
          label: "Undo",
          onClick: () => {
            undone += 1;
          },
        },
      },
      { title: "Address saved" },
    );

    await screen.getByRole("button", { name: "Undo" }).click();

    expect(undone).toBe(1);
    await expect
      .element(screen.getByText("Order cancelled"))
      .not.toBeInTheDocument();

    await screen.getByRole("button", { name: "Close" }).click();

    await expect
      .element(screen.getByText("Address saved"))
      .not.toBeInTheDocument();
  },
);

test("several toasts stack newest at the bottom, three at most", async () => {
  const screen = await show(
    { title: "First" },
    { title: "Second" },
    { title: "Third" },
    { title: "Fourth" },
  );

  await expect.element(screen.getByText("Fourth")).toBeVisible();
  await expect
    .poll(
      () =>
        document.querySelectorAll("[data-toast]:not([data-limited])").length,
    )
    .toBe(3);

  expect(toastBox("Fourth").top).toBeGreaterThan(toastBox("Third").top);
  expect(toastBox("Third").top).toBeGreaterThan(toastBox("Second").top);
});

test(
  "toasts are read out from a polite region, an error is read out at once as an alert, and each status says its name",
  { meta: { criteria: ["4.1.3", "1.4.1"] } },
  async () => {
    const screen = await show(
      { title: "Payment received", type: "success" },
      { title: "Stock is low", type: "warning" },
      { title: "Couldn't save address", type: "error" },
    );

    const region = screen.getByRole("region", { name: "Notifications" });

    await expect.element(region).toHaveAttribute("aria-live", "polite");
    await expect
      .element(
        region.getByRole("dialog", { name: "Success: Payment received" }),
      )
      .toBeInTheDocument();
    await expect
      .element(region.getByRole("dialog", { name: "Warning: Stock is low" }))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("Error: Couldn't save address");
  },
);

test("an error toast and every close button are exposed to a screen reader once focused", async () => {
  const screen = await show(
    { title: "Address saved" },
    { title: "Couldn't save address", type: "error" },
  );

  await expect
    .element(
      screen
        .getByRole("region")
        .getByText("Couldn't save address", { exact: false }),
    )
    .toBeVisible();
  await userEvent.keyboard("{F6}");
  await userEvent.tab();

  const focused = document.activeElement;

  expect(focused?.getAttribute("role")).toBe("alertdialog");
  expect(focused?.getAttribute("aria-hidden")).not.toBe("true");

  await userEvent.tab();

  expect(document.activeElement?.getAttribute("aria-label")).toBe("Close");
  expect(document.activeElement?.getAttribute("aria-hidden")).not.toBe("true");
});

test(
  "F6 moves focus to the toasts, so an action can be reached from the keyboard",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    const screen = await show({
      title: "Order cancelled",
      action: { label: "Undo", onClick: () => {} },
    });

    await expect.element(screen.getByText("Order cancelled")).toBeVisible();
    await userEvent.keyboard("{F6}");
    await expect
      .element(screen.getByRole("region", { name: "Notifications" }))
      .toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();

    await expect
      .element(screen.getByRole("button", { name: "Undo" }))
      .toHaveFocus();
  },
);

test("useToast outside a ToastProvider says what is missing", async () => {
  function Lost() {
    useToast();

    return null;
  }

  vi.spyOn(console, "error").mockImplementation(() => {});

  await expect(render(<Lost />)).rejects.toThrow(
    "useToast needs a ToastProvider above it.",
  );
});

test("open toasts of every status pass an accessibility scan, leaving the focus-time showing of hidden toasts to its own test", async () => {
  await commands.emulateMotionPreference("reduce");

  const { default: axe } = await import("axe-core");
  const screen = await show(
    { title: "Payment received", type: "success" },
    { title: "Stock is low", type: "warning" },
    {
      title: "Couldn't save address",
      description: "Check your connection and try again.",
      type: "error",
      action: { label: "Try again", onClick: () => {} },
    },
  );

  await expect
    .element(
      screen
        .getByRole("region")
        .getByText("Couldn't save address", { exact: false }),
    )
    .toBeVisible();

  await expect
    .poll(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    )
    .toBe(0);

  const results = await axe.run(document.body, {
    rules: { "aria-hidden-focus": { enabled: false } },
  });

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/toast.json",
  );
});
