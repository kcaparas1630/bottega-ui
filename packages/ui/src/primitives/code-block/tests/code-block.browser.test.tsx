import { highlightCode, useHighlightedCode } from "bottega-ui/highlight";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../../../../tests/harness/test-host.css";
import { scanRecord } from "../../../../tests/harness/wcag-criteria";
import { CodeBlock } from "../index";

afterEach(async () => {
  vi.restoreAllMocks();
  await page.viewport(414, 896);
});

const reached = `export function reached(stops: Stop[]): number {
  const index = stops.findIndex((stop) => stop.state === "current");
  return index;
  const index = stops.findLastIndex((stop) => stop.state !== "ahead");
  // Nothing reached yet means the first stop
  return index === -1 ? 0 : index;
}`;

function copiesTo() {
  return vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
}

test(
  "Copy puts the exact code on the clipboard, says Copied, announces it, and says Copy again after two seconds",
  { meta: { criteria: ["2.1.1", "4.1.3"] } },
  async () => {
    const writeText = copiesTo();
    const screen = await render(
      <CodeBlock
        code={reached}
        language="typescript"
        lineNumbers
        addedLines={[4, 5, 6]}
        removedLines={[2, 3]}
      />,
    );

    await userEvent.tab();
    await expect
      .element(screen.getByRole("button", { name: "Copy" }))
      .toHaveFocus();
    await userEvent.keyboard("{Enter}");

    expect(writeText).toHaveBeenCalledWith(reached);
    await expect
      .element(screen.getByRole("button", { name: "Copied" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("Copied to the clipboard");
    await expect
      .element(screen.getByRole("button", { name: "Copy" }), { timeout: 3000 })
      .toBeVisible();
  },
);

test("when the clipboard refuses, Copy reads Not copied and the reader is told to copy by hand", async () => {
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
    new Error("denied"),
  );

  const screen = await render(<CodeBlock code="bun add bottega-ui" />);

  await screen.getByRole("button", { name: "Copy" }).click();

  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Could not copy. Select the code and copy it instead");
  await expect
    .element(screen.getByRole("button", { name: "Not copied" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Copy" }), { timeout: 3000 })
    .toBeVisible();
});

test("a page with no clipboard says it could not copy instead of failing silently", async () => {
  const clipboard = Object.getOwnPropertyDescriptor(
    Navigator.prototype,
    "clipboard",
  );

  Object.defineProperty(navigator, "clipboard", {
    value: undefined,
    configurable: true,
  });

  try {
    const screen = await render(<CodeBlock code="bun add bottega-ui" />);

    await screen.getByRole("button", { name: "Copy" }).click();

    await expect
      .element(screen.getByRole("button", { name: "Not copied" }))
      .toBeVisible();
  } finally {
    Reflect.deleteProperty(navigator, "clipboard");

    if (clipboard !== undefined) {
      Object.defineProperty(Navigator.prototype, "clipboard", clipboard);
    }
  }
});

test("code wider than the block is marked as continuing past the edge it can scroll toward", async () => {
  await page.viewport(360, 640);

  const screen = await render(
    <CodeBlock code={reached} language="typescript" />,
  );
  const group = screen.getByRole("group", { name: "TypeScript code" });

  await expect.element(group).toHaveAttribute("data-continues-end");
  await expect.element(group).not.toHaveAttribute("data-continues-start");

  group.element().scrollLeft = group.element().scrollWidth;

  await expect.element(group).toHaveAttribute("data-continues-start");
  await expect.element(group).not.toHaveAttribute("data-continues-end");
});

test(
  "the code is a group named by its language that the keyboard can reach and scroll",
  { meta: { criteria: ["2.1.1"] } },
  async () => {
    await page.viewport(360, 640);
    copiesTo();

    const screen = await render(
      <CodeBlock code={reached} language="typescript" />,
    );
    const region = screen.getByRole("group", { name: "TypeScript code" });

    await userEvent.tab();
    await userEvent.tab();
    await expect.element(region).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");

    await expect.poll(() => region.element().scrollLeft).toBeGreaterThan(0);
  },
);

test("a block with no language is named as code and shows no language", async () => {
  const screen = await render(<CodeBlock code="bun add bottega-ui" />);

  await expect
    .element(screen.getByRole("group", { name: "Code" }))
    .toHaveTextContent("bun add bottega-ui");
});

test("added and removed lines are counted for screen readers and each says what happened to it", async () => {
  const screen = await render(
    <CodeBlock
      code={reached}
      language="typescript"
      addedLines={[4, 5, 6]}
      removedLines={[2, 3]}
    />,
  );

  await expect
    .element(screen.getByText("3 lines added, 2 removed"))
    .toBeInTheDocument();

  const code = screen.getByRole("group").element().textContent;

  expect(code).toMatch(/Removed:\s*const index = stops\.findIndex/);
  expect(code).toMatch(/Added:\s*\/\/ Nothing reached yet/);
});

test("counts given by the host replace the counted lines", async () => {
  const screen = await render(
    <CodeBlock
      code={reached}
      language="typescript"
      addedLines={[4]}
      changes={{ added: 120, removed: 230 }}
    />,
  );

  await expect
    .element(screen.getByText("120 lines added, 230 removed"))
    .toBeInTheDocument();
});

test("line numbers start where the host says and are left out of a selection", async () => {
  const screen = await render(
    <CodeBlock code={"first\nsecond"} lineNumbers startLine={41} />,
  );
  const numbers = screen.getByText("42").element();

  await expect.element(screen.getByText("41")).toBeVisible();
  expect(getComputedStyle(numbers).userSelect).toBe("none");
});

test("highlighted lines from the highlighter are drawn in the code token colours", async () => {
  const highlighted = await highlightCode("const total = 1;", "typescript");
  const screen = await render(
    <CodeBlock
      code="const total = 1;"
      language="typescript"
      colouredLines={highlighted}
    />,
  );

  expect(getComputedStyle(screen.getByText("const").element()).color).toBe(
    "rgb(154, 52, 18)",
  );
});

function Highlighting({ code }: { code: string }) {
  const coloured = useHighlightedCode(code, "python");

  return (
    <CodeBlock
      code={code}
      language="python"
      colouredLines={coloured}
      classNames={{ root: coloured === undefined ? "" : "is-coloured" }}
    />
  );
}

test("in the browser the code shows plain first, then the same coloured lines the server function gives", async () => {
  const code = "def busiest(orders):\n    return max(orders, default=None)";
  const screen = await render(<Highlighting code={code} />);
  const fromServer = await highlightCode(code, "python");

  await expect
    .poll(() => screen.container.querySelector(".is-coloured"))
    .not.toBeNull();

  const drawn = [
    ...screen.container.querySelectorAll("[data-line] > span:last-child"),
  ].map((line) =>
    [...line.children].map((token) => ({
      content: token.textContent,
      color:
        token instanceof HTMLElement
          ? token.style.color || undefined
          : undefined,
    })),
  );

  expect(drawn).toEqual(
    fromServer.map((line) =>
      line.map((token) => ({ content: token.content, color: token.color })),
    ),
  );
});

test("a language the highlighter does not know comes back as plain lines without an error", async () => {
  const unknown: string = "kotlin";

  await expect(highlightCode("val total = 1", unknown)).resolves.toEqual([
    [{ content: "val total = 1" }],
  ]);
});

test("a plain block, a highlighted block and a diff pass an accessibility scan", async () => {
  const { default: axe } = await import("axe-core");
  const highlighted = await highlightCode(reached, "typescript");
  const screen = await render(
    <main className="grid gap-4">
      <CodeBlock code="bun add bottega-ui" language="shell" />
      <CodeBlock
        code={reached}
        language="typescript"
        colouredLines={highlighted}
        lineNumbers
        highlightedLines={[2]}
      />
      <CodeBlock
        code={reached}
        language="typescript"
        colouredLines={highlighted}
        lineNumbers
        addedLines={[4, 5, 6]}
        removedLines={[2, 3]}
      />
    </main>,
  );

  const results = await axe.run(screen.container);

  expect(results.violations).toEqual([]);

  await expect(scanRecord(results)).toMatchFileSnapshot(
    "../../../../accessibility/code-block.json",
  );
});

function luminance(colour: string) {
  const channels = (colour.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);

  const [red = 0, green = 0, blue = 0] = channels.map((channel) => {
    const share = channel / 255;

    return share <= 0.039_28 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(text: string, ground: string) {
  const [lighter, darker] = [luminance(text), luminance(ground)].sort(
    (first, second) => second - first,
  );

  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

test("every code colour reads at 4.5 to 1 or more on white and on the added and removed tints", async () => {
  const kinds = [
    "keyword",
    "string",
    "function",
    "type",
    "number",
    "comment",
    "punctuation",
    "tag",
  ];
  const grounds = ["panel-white", "code-added", "code-removed"];
  const screen = await render(
    <div>
      {grounds.map((ground) => (
        <p
          key={ground}
          data-testid={ground}
          style={{ backgroundColor: `var(--color-${ground})` }}
        >
          {kinds.map((kind) => (
            <span
              key={kind}
              data-testid={`${ground}-${kind}`}
              style={{ color: `var(--color-code-${kind})` }}
            >
              {kind}
            </span>
          ))}
        </p>
      ))}
    </div>,
  );

  for (const ground of grounds) {
    const background = getComputedStyle(
      screen.getByTestId(ground).element(),
    ).backgroundColor;

    for (const kind of kinds) {
      const colour = getComputedStyle(
        screen.getByTestId(`${ground}-${kind}`).element(),
      ).color;

      expect(
        contrast(colour, background),
        `${kind} on ${ground}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});
