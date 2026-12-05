import { expect, test } from "vitest";
import { criteriaPassedBy } from "../src/tokens/tests/wcag-criteria";

const rule = (...tags: string[]) => ({ tags });

const scan = (
  passes: { tags: string[] }[],
  incomplete: { tags: string[] }[] = [],
) => ({ passes, incomplete });

test("names each WCAG criterion a passing rule checks", () => {
  expect(
    criteriaPassedBy(scan([rule("wcag2a", "wcag412", "cat.aria")])),
  ).toEqual(["4.1.2"]);
});

test("reads two-digit criterion numbers", () => {
  expect(criteriaPassedBy(scan([rule("wcag21aa", "wcag1410")]))).toEqual([
    "1.4.10",
  ]);
});

test("counts only level A and AA rules", () => {
  expect(
    criteriaPassedBy(
      scan([rule("wcag2aaa", "wcag146"), rule("best-practice", "cat.aria")]),
    ),
  ).toEqual([]);
});

test("lists each criterion once, in WCAG order, across several scans", () => {
  expect(
    criteriaPassedBy(
      scan([rule("wcag2aa", "wcag1410"), rule("wcag2a", "wcag412")]),
      scan([rule("wcag2aa", "wcag143"), rule("wcag2a", "wcag412")]),
    ),
  ).toEqual(["1.4.3", "1.4.10", "4.1.2"]);
});

test("leaves out a level AAA criterion that a level A rule also checks", () => {
  expect(
    criteriaPassedBy(scan([rule("wcag2a", "wcag211", "wcag213")])),
  ).toEqual(["2.1.1"]);
});

test("leaves out a criterion that one of its rules could not decide", () => {
  expect(
    criteriaPassedBy(
      scan(
        [rule("wcag2aa", "wcag143"), rule("wcag2a", "wcag412")],
        [rule("wcag2aa", "wcag143")],
      ),
    ),
  ).toEqual(["4.1.2"]);
});
