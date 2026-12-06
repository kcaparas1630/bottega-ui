import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../tokens/tests/test-host.css";
import { Button } from "../../button";
import { ToastProvider, useToast, type ToastOptions } from "../index";

function Announce({ toasts }: { toasts: readonly ToastOptions[] }) {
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

const states = [
  { name: "plain", width: 1280, toasts: [{ title: "Address saved" }] },
  {
    name: "success",
    width: 1280,
    toasts: [
      {
        title: "Payment received",
        description: "£48.00 from Ana Mendes.",
        type: "success",
      },
    ],
  },
  {
    name: "warning",
    width: 1280,
    toasts: [
      {
        title: "Stock is low",
        description: "Three left of the linen shirt.",
        type: "warning",
      },
    ],
  },
  {
    name: "error",
    width: 1280,
    toasts: [
      {
        title: "Couldn't save address",
        description: "Check your connection and try again.",
        type: "error",
      },
    ],
  },
  {
    name: "an action",
    width: 1280,
    toasts: [
      {
        title: "Order cancelled",
        description: "#2041 won't ship.",
        action: { label: "Undo", onClick: () => {} },
      },
    ],
  },
  {
    name: "three stacked",
    width: 1280,
    toasts: [
      { title: "Address saved" },
      { title: "Payment received", type: "success" },
      { title: "Couldn't save address", type: "error" },
    ],
  },
  {
    name: "a phone",
    width: 390,
    toasts: [
      {
        title: "Order cancelled",
        description: "#2041 won't ship.",
        action: { label: "Undo", onClick: () => {} },
      },
    ],
  },
] as const satisfies readonly {
  name: string;
  width: number;
  toasts: readonly ToastOptions[];
}[];

for (const state of states) {
  test(`a toast looks as designed with ${state.name}`, async () => {
    await page.viewport(state.width, 480);
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });

    const screen = await render(
      <ToastProvider>
        <main className="p-6 font-house">
          <Announce toasts={state.toasts} />
        </main>
      </ToastProvider>,
    );

    await screen.getByRole("button", { name: "Announce" }).click();
    await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
    await expect
      .poll(
        () =>
          document.querySelectorAll("[data-toast]:not([data-starting-style])")
            .length,
      )
      .toBe(state.toasts.length);

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `toast-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
