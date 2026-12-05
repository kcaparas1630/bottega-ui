import { expect, test } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const packageFolder = path.resolve(import.meta.dirname, "..");
const primitivesFolder = path.join(packageFolder, "src", "primitives");
const recordsFolder = path.join(packageFolder, "accessibility");
const browserTestEnding = ".browser.test.tsx";

function familiesWithBrowserTests() {
  return readdirSync(primitivesFolder).flatMap((family) => {
    const testsFolder = path.join(primitivesFolder, family, "tests");

    if (!existsSync(testsFolder)) return [];

    return readdirSync(testsFolder)
      .filter((file) => file.endsWith(browserTestEnding))
      .map((file) => file.slice(0, -browserTestEnding.length));
  });
}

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

test.each(familiesWithBrowserTests())(
  "%s records the WCAG criteria its accessibility scan covers",
  (name) => {
    const criteria = scannedCriteriaOf(name);

    expect(Array.isArray(criteria) && criteria.length > 0).toBe(true);
  },
);
