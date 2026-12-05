import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
const otherRepository = mkdtempSync(path.join(tmpdir(), "bottega-lint-"));

const otherRepositoryFiles: Record<string, string> = {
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
  "anywhere/floating.ts":
    "export async function save() {}\nexport function submit() {\n  save();\n}\n",
  "anywhere/avoided.ts": "export const consumerName = 1;\n",
  "anywhere/crowded.ts":
    "export function total(values: number[]) {\n  const first = values[0];\n  console.log(first);\n  let second = values[1];\n  second += 1;\n\n  return second;\n}\n",
  "anywhere/spaced.ts":
    "export function total(values: number[]) {\n  const first = values[0];\n\n  console.log(first);\n\n  let second = values[1];\n\n  second += 1;\n\n  return second;\n}\n",
  "named/avoided.ts": "export const consumerName = 1;\n",
  "named/not-enforced.ts": "export const kitName = 1;\n",
};

for (const [relativePath, content] of Object.entries(otherRepositoryFiles)) {
  const filePath = path.join(otherRepository, relativePath);

  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, content);
}

const lint = spawnSync(
  process.execPath,
  [eslintBin, "--format", "json", "anywhere", "named"],
  { cwd: otherRepository, encoding: "utf8" },
);
const parsedOutput: unknown = JSON.parse(lint.stdout || "[]");
const results = Array.isArray(parsedOutput)
  ? parsedOutput.filter(isLintResult)
  : [];

function listRulesBroken(relativePath: string) {
  const result = results.find(
    (candidate) =>
      candidate.filePath === path.join(otherRepository, relativePath),
  );

  return result?.messages.map((message) => message.ruleId) ?? [];
}

afterAll(() => {
  rmSync(otherRepository, { recursive: true, force: true });
});

describe("the shared lint config, extended by another repository", () => {
  it("lints every file it is given", () => {
    expect(lint.stderr).not.toMatch(/error/i);
    expect(results).toHaveLength(7);
  });

  it("refuses a comment in any source file", () => {
    expect(listRulesBroken("anywhere/note.ts")).toContain(
      "bottega/no-comments",
    );
  });

  it("refuses a const or let and an expression with no blank line between them, either way round", () => {
    expect(
      listRulesBroken("anywhere/crowded.ts").filter(
        (rule) => rule === "padding-line-between-statements",
      ),
    ).toHaveLength(3);
  });

  it("accepts declarations and expressions separated by blank lines", () => {
    expect(listRulesBroken("anywhere/spaced.ts")).not.toContain(
      "padding-line-between-statements",
    );
  });

  it("refuses a mistake only the type checker can see", () => {
    expect(listRulesBroken("anywhere/floating.ts")).toContain(
      "@typescript-eslint/no-floating-promises",
    );
  });

  it("refuses a word the repository's glossary lists under Avoid, inside the glossary files", () => {
    expect(listRulesBroken("named/avoided.ts")).toContain(
      "bottega/no-avoided-glossary-words",
    );
  });

  it("lets an avoided word through outside the glossary files", () => {
    expect(listRulesBroken("anywhere/avoided.ts")).not.toContain(
      "bottega/no-avoided-glossary-words",
    );
  });

  it("lets through an avoided word the repository has not enforced yet", () => {
    expect(listRulesBroken("named/not-enforced.ts")).not.toContain(
      "bottega/no-avoided-glossary-words",
    );
  });
});
