type Rule = { tags: readonly string[] };

type ScanResults = {
  passes: readonly Rule[];
  incomplete: readonly Rule[];
};

export const wcag22LevelAAndAA = new Set([
  "1.1.1",
  "1.2.1",
  "1.2.2",
  "1.2.3",
  "1.2.4",
  "1.2.5",
  "1.3.1",
  "1.3.2",
  "1.3.3",
  "1.3.4",
  "1.3.5",
  "1.4.1",
  "1.4.2",
  "1.4.3",
  "1.4.4",
  "1.4.5",
  "1.4.10",
  "1.4.11",
  "1.4.12",
  "1.4.13",
  "2.1.1",
  "2.1.2",
  "2.1.4",
  "2.2.1",
  "2.2.2",
  "2.3.1",
  "2.4.1",
  "2.4.2",
  "2.4.3",
  "2.4.4",
  "2.4.5",
  "2.4.6",
  "2.4.7",
  "2.4.11",
  "2.5.1",
  "2.5.2",
  "2.5.3",
  "2.5.4",
  "2.5.7",
  "2.5.8",
  "3.1.1",
  "3.1.2",
  "3.2.1",
  "3.2.2",
  "3.2.3",
  "3.2.4",
  "3.2.6",
  "3.3.1",
  "3.3.2",
  "3.3.3",
  "3.3.4",
  "3.3.7",
  "3.3.8",
  "4.1.2",
  "4.1.3",
]);

const criterionPrefix = "wcag";

function isDigit(character: string) {
  return character >= "0" && character <= "9";
}

function criterionOf(tag: string) {
  const digits = tag.slice(criterionPrefix.length);

  if (!tag.startsWith(criterionPrefix) || digits.length < 3) return undefined;

  for (const character of digits) {
    if (!isDigit(character)) return undefined;
  }

  return `${digits[0] ?? ""}.${digits[1] ?? ""}.${digits.slice(2)}`;
}

function criteriaOf(rules: readonly Rule[]) {
  return rules.flatMap((rule) =>
    rule.tags.flatMap((tag) => {
      const criterion = criterionOf(tag);

      return criterion && wcag22LevelAAndAA.has(criterion) ? [criterion] : [];
    }),
  );
}

export function inWcagOrder(first: string, second: string) {
  return first.localeCompare(second, "en", { numeric: true });
}

export function criteriaPassedBy(...scans: readonly ScanResults[]) {
  const undecided = new Set(
    scans.flatMap((scan) => criteriaOf(scan.incomplete)),
  );
  const passed = new Set(scans.flatMap((scan) => criteriaOf(scan.passes)));

  return [...passed]
    .filter((criterion) => !undecided.has(criterion))
    .sort(inWcagOrder);
}

export function scanRecord(...scans: readonly ScanResults[]) {
  return `${JSON.stringify({ scannedCriteria: criteriaPassedBy(...scans) }, null, 2)}\n`;
}
