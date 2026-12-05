import { expect, test } from "vitest";
import { criteriaPassedBy } from "../src/tokens/tests/wcag-criteria";

const rule = (...tags: string[]) => ({ tags });

test("names each WCAG criterion a passing rule checks", () => {
  expect(
    criteriaPassedBy({ passes: [rule("wcag2a", "wcag412", "cat.aria")] }),
  ).toEqual(["4.1.2"]);
});

test("reads two-digit criterion numbers", () => {
  expect(criteriaPassedBy({ passes: [rule("wcag21aa", "wcag1410")] })).toEqual([
    "1.4.10",
  ]);
});

test("counts only level A and AA rules", () => {
  expect(
    criteriaPassedBy({
      passes: [rule("wcag2aaa", "wcag146"), rule("best-practice", "cat.aria")],
    }),
  ).toEqual([]);
});

test("lists each criterion once, in WCAG order, across several scans", () => {
  expect(
    criteriaPassedBy(
      { passes: [rule("wcag2aa", "wcag1410"), rule("wcag2a", "wcag412")] },
      { passes: [rule("wcag2aa", "wcag143"), rule("wcag2a", "wcag412")] },
    ),
  ).toEqual(["1.4.3", "1.4.10", "4.1.2"]);
});
