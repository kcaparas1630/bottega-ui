import { expect, test } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const packageFolder = path.resolve(import.meta.dirname, "..");
const primitivesFolder = path.join(packageFolder, "src", "primitives");
const recordsFolder = path.join(packageFolder, "accessibility");
const browserTestEnding = ".browser.test.tsx";

function scanTestsOf(family: string) {
  const testsFolder = path.join(primitivesFolder, family, "tests");

  if (!existsSync(testsFolder)) return [];

  return readdirSync(testsFolder)
    .filter((file) => file.endsWith(browserTestEnding))
    .map((file) => file.slice(0, -browserTestEnding.length));
}

const families = readdirSync(primitivesFolder);

function scannedCriteriaOf(name: string): unknown {
  const record = path.join(recordsFolder, `${name}.json`);

  if (!existsSync(record)) return [];

  const parsed: unknown = JSON.parse(readFileSync(record, "utf8"));

  return typeof parsed === "object" &&
    parsed !== null &&
    "scannedCriteria" in parsed
    ? parsed.scannedCriteria
    : [];
}

test.each(families)("the %s family has a browser test to scan", (family) => {
  expect(scanTestsOf(family).length).toBeGreaterThan(0);
});

test.each(families.flatMap((family) => scanTestsOf(family)))(
  "%s records the WCAG criteria its accessibility scan covers",
  (name) => {
    const criteria = scannedCriteriaOf(name);

    expect(Array.isArray(criteria) && criteria.length > 0).toBe(true);
  },
);
