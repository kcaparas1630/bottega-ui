import { execFileSync } from "node:child_process";

const allowedFiles = [
  "GLOSSARY.md",
  "README.md",
  "AGENTS.md",
  "CLAUDE.md",
  "PRODUCT.md",
  "DESIGN.md",
  "packages/ui/CHANGELOG.md",
];
const allowedFolders = [
  "docs/adr/",
  "docs/principles/",
  "docs/agents/",
  ".impeccable/",
  ".changeset/",
];

function isAllowedProse(filePath: string) {
  return (
    allowedFiles.includes(filePath) ||
    allowedFolders.some((folder) => filePath.startsWith(folder))
  );
}

const repositoryFiles = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard"],
  { encoding: "utf8" },
)
  .split("\n")
  .filter((filePath) => filePath.length > 0);

const forbiddenProse = repositoryFiles.filter(
  (filePath) =>
    /\.(md|mdx|markdown)$/i.test(filePath) && !isAllowedProse(filePath),
);

if (forbiddenProse.length > 0) {
  console.error(
    `Markdown is allowed only in ${[...allowedFiles, ...allowedFolders].join(", ")} (ADR 0004). Found:`,
  );
  for (const filePath of forbiddenProse) {
    console.error(`  ${filePath}`);
  }

  process.exitCode = 1;
} else {
  console.log("Prose is only in the allowed places.");
}
