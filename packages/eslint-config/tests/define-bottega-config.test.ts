import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

interface LintResult {
  filePath: string;
  messages: { ruleId: string | null }[];
}

function isLintResult(value: unknown): value is LintResult {
  return (
    typeof value === "object" &&
    value !== null &&
    "filePath" in value &&
    "messages" in value &&
    Array.isArray(value.messages)
  );
}

const repositoryRoot = path.resolve(__dirname, "../../..");
const sharedConfigEntry = path.resolve(__dirname, "../src/index.ts");
const eslintBin = path.join(
  repositoryRoot,
  "node_modules/eslint/bin/eslint.js",
);
const hostRepository = mkdtempSync(path.join(tmpdir(), "bottega-lint-"));

const hostFiles: Record<string, string> = {
  "GLOSSARY.md":
    "**Host app**:\nThe app that installs the package.\n_Avoid_: Consumer, kit\n",
  "tsconfig.json": JSON.stringify({
    compilerOptions: {
      strict: true,
      noEmit: true,
      target: "es2022",
      module: "esnext",
      moduleResolution: "bundler",
    },
    include: ["**/*.ts"],
  }),
  "eslint.config.ts": [
    `import { defineBottegaConfig } from ${JSON.stringify(sharedConfigEntry)};`,
    "",
    "export default defineBottegaConfig({",
    "  tsconfigRootDir: import.meta.dirname,",
    "  glossary: {",
    "    path: `${import.meta.dirname}/GLOSSARY.md`,",
    '    files: ["named/**"],',
    '    notEnforcedYet: ["kit"],',
    "  },",
    "});",
    "",
  ].join("\n"),
  "anywhere/note.ts": "// a note\nexport const total = 1;\n",
  "anywhere/any.ts": "export const total: any = 1;\n",
  "anywhere/avoided.ts": "export const consumerName = 1;\n",
  "named/avoided.ts": "export const consumerName = 1;\n",
  "named/not-enforced.ts": "export const kitName = 1;\n",
};

for (const [relativePath, content] of Object.entries(hostFiles)) {
  const filePath = path.join(hostRepository, relativePath);
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, content);
}

const lint = spawnSync(
  process.execPath,
  [eslintBin, "--format", "json", "anywhere", "named"],
  { cwd: hostRepository, encoding: "utf8" },
);
const parsedOutput: unknown = JSON.parse(lint.stdout || "[]");
const results = Array.isArray(parsedOutput)
  ? parsedOutput.filter(isLintResult)
  : [];

function listRulesBroken(relativePath: string) {
  const result = results.find(
    (candidate) =>
      candidate.filePath === path.join(hostRepository, relativePath),
  );

  return result?.messages.map((message) => message.ruleId) ?? [];
}

describe("the shared lint config, extended by a host repository", () => {
  it("lints every file it is given", () => {
    expect(lint.stderr).toBe("");
    expect(results).toHaveLength(5);
  });

  it("refuses a comment in any source file", () => {
    expect(listRulesBroken("anywhere/note.ts")).toContain(
      "bottega/no-comments",
    );
  });

  it("refuses a type-checked mistake", () => {
    expect(listRulesBroken("anywhere/any.ts")).toContain(
      "@typescript-eslint/no-explicit-any",
    );
  });

  it("refuses a word the host's glossary lists under Avoid, inside the glossary files", () => {
    expect(listRulesBroken("named/avoided.ts")).toContain(
      "bottega/no-avoided-glossary-words",
    );
  });

  it("lets an avoided word through outside the glossary files", () => {
    expect(listRulesBroken("anywhere/avoided.ts")).not.toContain(
      "bottega/no-avoided-glossary-words",
    );
  });

  it("lets through an avoided word the host has not enforced yet", () => {
    expect(listRulesBroken("named/not-enforced.ts")).not.toContain(
      "bottega/no-avoided-glossary-words",
    );
  });
});
