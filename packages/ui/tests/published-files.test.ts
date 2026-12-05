import { execFileSync } from "node:child_process";
import path from "node:path";
import { expect, test } from "vitest";

const packageFolder = path.resolve(import.meta.dirname, "..");

function pathOf(file: unknown) {
  if (typeof file !== "object" || file === null || !("path" in file)) return [];

  return typeof file.path === "string" ? [file.path] : [];
}

function listPublishedFiles() {
  const report: unknown = JSON.parse(
    execFileSync("npm", ["pack", "--dry-run", "--json"], {
      cwd: packageFolder,
      encoding: "utf8",
      shell: true,
    }),
  );

  if (!Array.isArray(report)) return [];

  const packed: unknown = report[0];

  if (typeof packed !== "object" || packed === null || !("files" in packed)) {
    return [];
  }

  return Array.isArray(packed.files) ? packed.files.flatMap(pathOf) : [];
}

test("the published package carries its licence", () => {
  expect(listPublishedFiles()).toContain("LICENSE");
});
