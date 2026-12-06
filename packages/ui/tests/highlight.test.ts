import { describe, expect, test } from "vitest";
import { highlightCode } from "bottega-ui/highlight";

describe("highlightCode", () => {
  test("colours a keyword with the code keyword token and keeps every line", async () => {
    const lines = await highlightCode(
      "const total = 1;\nreturn total;",
      "typescript",
    );

    expect(lines).toHaveLength(2);
    expect(lines[0]?.find((token) => token.content === "const")?.color).toBe(
      "var(--color-code-keyword)",
    );
    expect(
      lines.map((line) => line.map((token) => token.content).join("")),
    ).toEqual(["const total = 1;", "return total;"]);
  });

  test("colours a string with the code string token in another language", async () => {
    const lines = await highlightCode('print("orders")', "python");
    const string = lines[0]?.find((token) => token.content.includes("orders"));

    expect(string?.color).toBe("var(--color-code-string)");
  });

  test("gives back the code as plain lines when no language is given", async () => {
    const lines = await highlightCode("bun add bottega-ui\nbun run build");

    expect(lines).toEqual([
      [{ content: "bun add bottega-ui" }],
      [{ content: "bun run build" }],
    ]);
  });
});
