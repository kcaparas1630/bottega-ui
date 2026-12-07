import { highlightCode } from "bottega-ui/highlight";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { CodeBlock, type CodeBlockProperties } from "../index";

const confirm = `export function DeleteAddress({ onRemove }: Props) {
  return (
    <Confirm
      trigger={<Button>Delete</Button>}
      title="Delete this address?"
      cancel={<Button>Cancel</Button>}
      confirm={<Button variant="destructive" onClick={onRemove}>Delete address</Button>}
    />
  );
}`;

const reached = `export function reached(stops: Stop[]): number {
  const index = stops.findIndex((stop) => stop.state === "current");
  return index;
  const index = stops.findLastIndex((stop) => stop.state !== "ahead");
  // Nothing reached yet means the first stop
  return index === -1 ? 0 : index;
}`;

const busiest = `def busiest(orders: list[Order]) -> Order | None:
    """Return the order with the highest total."""
    return max(orders, key=lambda order: order.total, default=None)`;

const linen = `## Caring for linen

Wash at 40°C. Keep it **apart from towels** and read [the guide](/care).

- Turn it inside out
> Linen looks better at ten years than at one.`;

type State = {
  name: string;
  width: number;
  block: Omit<CodeBlockProperties, "colouredLines">;
  then?: "copy" | "focus copy" | "fail copy" | "hover copy";
};

const states: State[] = [
  {
    name: "plain with no language",
    width: 640,
    block: { code: "bun add bottega-ui" },
  },
  {
    name: "TSX with line numbers and highlighted lines",
    width: 900,
    block: {
      code: confirm,
      language: "tsx",
      lineNumbers: true,
      highlightedLines: [5, 7],
    },
  },
  {
    name: "Python starting mid-file on a phone",
    width: 390,
    block: {
      code: busiest,
      language: "python",
      lineNumbers: true,
      startLine: 41,
    },
  },
  {
    name: "Markdown",
    width: 640,
    block: { code: linen, language: "markdown" },
  },
  {
    name: "a diff with its counts",
    width: 900,
    block: {
      code: reached,
      language: "typescript",
      lineNumbers: true,
      addedLines: [4, 5, 6],
      removedLines: [2, 3],
    },
  },
  {
    name: "a diff with large counts on a phone",
    width: 390,
    block: {
      code: reached,
      language: "typescript",
      lineNumbers: true,
      addedLines: [4, 5, 6],
      removedLines: [2, 3],
      changes: { added: 120, removed: 230 },
    },
  },
  {
    name: "just copied",
    width: 640,
    block: { code: busiest, language: "python" },
    then: "copy",
  },
  {
    name: "Copy focused from the keyboard",
    width: 640,
    block: { code: busiest, language: "python" },
    then: "focus copy",
  },
  {
    name: "a copy the clipboard refused",
    width: 640,
    block: { code: busiest, language: "python" },
    then: "fail copy",
  },
  {
    name: "Copy hovered",
    width: 640,
    block: { code: busiest, language: "python" },
    then: "hover copy",
  },
];

for (const state of states) {
  test(`a code block looks as designed: ${state.name}`, async () => {
    await page.viewport(state.width, 420);
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await userEvent.hover(page.elementLocator(document.body), {
      position: { x: 1, y: 1 },
    });

    const highlighted = await highlightCode(
      state.block.code,
      state.block.language,
    );
    const screen = await render(
      <div className="p-4">
        <CodeBlock {...state.block} colouredLines={highlighted} />
      </div>,
    );

    if (state.then === "copy") {
      await screen.getByRole("button", { name: "Copy" }).click();
      await expect
        .element(screen.getByRole("button", { name: "Copied" }))
        .toBeVisible();
      await userEvent.hover(page.elementLocator(document.body), {
        position: { x: 1, y: 1 },
      });
    }

    if (state.then === "fail copy") {
      vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
        new Error("denied"),
      );
      await screen.getByRole("button", { name: "Copy" }).click();
      await expect
        .element(screen.getByRole("button", { name: "Not copied" }))
        .toBeVisible();
      await userEvent.hover(page.elementLocator(document.body), {
        position: { x: 1, y: 1 },
      });
    }

    if (state.then === "hover copy") {
      await userEvent.hover(screen.getByRole("button", { name: "Copy" }));
    }

    if (state.then === "focus copy") {
      await userEvent.tab();
    }

    await expect(page.elementLocator(document.body)).toMatchScreenshot(
      `code-block-${state.name.replaceAll(" ", "-")}`,
    );
  });
}
