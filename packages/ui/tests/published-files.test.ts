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

test("the published package carries its licence", () => {
  expect(readPackReport()).toHaveProperty(
    [0, "files"],
    expect.arrayContaining([expect.objectContaining({ path: "LICENSE" })]),
  );
});

test("the published package carries each family's accessibility scan record", () => {
  expect(readPackReport()).toHaveProperty(
    [0, "files"],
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
