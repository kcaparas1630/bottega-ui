import { expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const packageFolder = path.resolve(import.meta.dirname, "..");
const repositoryRoot = path.resolve(packageFolder, "../..");

function readPackReport(): unknown {
  return JSON.parse(
    execFileSync("npm", ["pack", "--dry-run", "--json"], {
      cwd: packageFolder,
      encoding: "utf8",
      shell: true,
    }),
  );
}

function publishedFiles(): unknown {
  const report = readPackReport();
  const packed: unknown = Array.isArray(report)
    ? report[0]
    : typeof report === "object" && report !== null
      ? Object.values(report)[0]
      : undefined;

  return typeof packed === "object" && packed !== null && "files" in packed
    ? packed.files
    : [];
}

test("the published package carries its licence", () => {
  expect(publishedFiles()).toEqual(
    expect.arrayContaining([expect.objectContaining({ path: "LICENSE" })]),
  );
});

test("the published package carries each family's accessibility scan record", () => {
  expect(publishedFiles()).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ path: "dist/accessibility/switch.json" }),
    ]),
  );
});

test("the package's licence is the repository's licence", () => {
  const readLicence = (folder: string) =>
    readFileSync(path.join(folder, "LICENSE"), "utf8");

  expect(readLicence(packageFolder)).toBe(readLicence(repositoryRoot));
});
