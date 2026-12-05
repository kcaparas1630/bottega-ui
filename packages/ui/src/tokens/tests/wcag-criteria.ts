type ScanResults = { passes: readonly { tags: readonly string[] }[] };

const levelsInScope = new Set([
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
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

function inWcagOrder(first: string, second: string) {
  return first.localeCompare(second, "en", { numeric: true });
}

export function criteriaPassedBy(...scans: readonly ScanResults[]) {
  const criteria = new Set<string>();

  for (const scan of scans) {
    for (const rule of scan.passes) {
      if (!rule.tags.some((tag) => levelsInScope.has(tag))) continue;

      for (const tag of rule.tags) {
        const criterion = criterionOf(tag);

        if (criterion) criteria.add(criterion);
      }
    }
  }

  return [...criteria].sort(inWcagOrder);
}

export function scanRecord(...scans: readonly ScanResults[]) {
  return `${JSON.stringify({ scannedCriteria: criteriaPassedBy(...scans) }, null, 2)}\n`;
}
