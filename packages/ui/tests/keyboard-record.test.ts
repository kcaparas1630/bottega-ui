import { expect, test } from "vitest";
import { keyboardRecord } from "../src/tokens/tests/keyboard-record";

const passed = (name: string, criteria?: string[]) => ({
  name,
  criteria,
  passed: true,
});

test("lists each declared criterion with the tests that check it", () => {
  expect(
    JSON.parse(
      keyboardRecord([
        passed("Space switches it", ["2.1.1"]),
        passed("Tab skips it when disabled", ["2.1.1", "2.4.3"]),
        passed("the thumb travels"),
      ]),
    ),
  ).toEqual({
    keyboardCriteria: {
      "2.1.1": ["Space switches it", "Tab skips it when disabled"],
      "2.4.3": ["Tab skips it when disabled"],
    },
  });
});

test("claims nothing for a test that did not pass", () => {
  expect(
    JSON.parse(
      keyboardRecord([
        { name: "Space switches it", criteria: ["2.1.1"], passed: false },
      ]),
    ),
  ).toEqual({ keyboardCriteria: {} });
});

test("orders criteria as WCAG does", () => {
  expect(keyboardRecord([passed("a", ["2.4.11", "2.4.3", "2.1.1"])])).toBe(
    `${JSON.stringify(
      { keyboardCriteria: { "2.1.1": ["a"], "2.4.3": ["a"], "2.4.11": ["a"] } },
      null,
      2,
    )}
`,
  );
});

test("refuses a criterion outside WCAG 2.2 level A and AA", () => {
  expect(() => keyboardRecord([passed("a", ["2.1.3"])])).toThrow(
    "a declares 2.1.3, which is not a WCAG 2.2 level A or AA criterion.",
  );
});
