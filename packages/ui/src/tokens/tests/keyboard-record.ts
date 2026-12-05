import { inWcagOrder, wcag22LevelAAndAA } from "./wcag-criteria";

export type RecordedTest = {
  name: string;
  criteria?: readonly string[] | undefined;
  passed: boolean;
};

function refuseUnknownCriteria(test: RecordedTest) {
  for (const criterion of test.criteria ?? []) {
    if (!wcag22LevelAAndAA.has(criterion)) {
      throw new Error(
        `${test.name} declares ${criterion}, which is not a WCAG 2.2 level A or AA criterion.`,
      );
    }
  }
}

export function keyboardRecord(tests: readonly RecordedTest[]) {
  const testsByCriterion = new Map<string, string[]>();

  for (const test of tests) {
    refuseUnknownCriteria(test);

    if (!test.passed) continue;

    for (const criterion of test.criteria ?? []) {
      testsByCriterion.set(criterion, [
        ...(testsByCriterion.get(criterion) ?? []),
        test.name,
      ]);
    }
  }

  const keyboardCriteria = Object.fromEntries(
    [...testsByCriterion].sort(([first], [second]) =>
      inWcagOrder(first, second),
    ),
  );

  return `${JSON.stringify({ keyboardCriteria }, null, 2)}\n`;
}

export type RecordRun = {
  filteredByName: boolean;
  someTestSkipped: boolean;
  matches: boolean;
  rewrites: boolean;
};

export function recordAction(run: RecordRun) {
  if (run.filteredByName && run.someTestSkipped) return "leave";

  if (run.matches) return "leave";

  return run.rewrites ? "rewrite" : "stale";
}
