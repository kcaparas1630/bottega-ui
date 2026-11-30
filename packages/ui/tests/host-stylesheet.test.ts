import { expect, test } from "vitest";
import path from "node:path";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";

const repositoryRoot = path.resolve(import.meta.dirname, "../../..");
const builtPackage = path.join(repositoryRoot, "packages", "ui", "dist");
const hostStylesheet = [
  '@import "tailwindcss";',
  '@import "@bottega/ui/styles.css";',
].join("\n");

async function compileHostStylesheet() {
  return compile(hostStylesheet, {
    base: repositoryRoot,
    onDependency: () => undefined,
  });
}

test("a host app's one stylesheet import tells Tailwind to scan the built package", async () => {
  const compiler = await compileHostStylesheet();
  const scannedFolders = compiler.sources.map((source) =>
    path.resolve(source.base, source.pattern),
  );

  expect(scannedFolders).toContain(builtPackage);
});

test("a host app gets the house tokens as Tailwind utilities", async () => {
  const compiler = await compileHostStylesheet();
  const css = compiler.build(["bg-line-yellow", "text-sign-ink"]);

  expect(css).toContain("--color-line-yellow: #f2b90c");
  expect(css).toContain("--color-sign-ink: #171715");
  expect(css).toContain("background-color: var(--color-line-yellow)");
});

test("a host app's CSS carries the classes the package's components are drawn with", async () => {
  const compiler = await compileHostStylesheet();
  const scanner = new Scanner({ sources: compiler.sources });
  const css = compiler.build(scanner.scan());

  expect(css).toContain(".bg-line-yellow");
  expect(css).toContain(".rounded-control");
  expect(css).toContain("aria-busy");
});
