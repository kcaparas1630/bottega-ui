import { readFileSync } from "node:fs";
import path from "node:path";
import nextPlugin from "@next/eslint-plugin-next";
import prettierConfig from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";
import { avoidedTermsNotEnforcedYet } from "./eslint-rules/avoided-terms-not-enforced-yet";
import { bottegaPlugin } from "./eslint-rules/bottega-plugin";
import { readAvoidedTerms } from "./eslint-rules/read-avoided-terms";

const glossary = readFileSync(
  path.join(import.meta.dirname, "GLOSSARY.md"),
  "utf8",
);
const enforcedAvoidedTerms = readAvoidedTerms(glossary).filter(
  (term) => !avoidedTermsNotEnforcedYet.includes(term),
);

const catalogueSite = "apps/catalogue-site";
const nextCoreWebVitals = nextPlugin.configs["core-web-vitals"];
const nextRulesAsErrors = Object.fromEntries(
  Object.keys(nextCoreWebVitals.rules ?? {}).map((name) => [
    name,
    "error" as const,
  ]),
);

export default defineConfig(
  globalIgnores([
    "**/.next/",
    "**/next-env.d.ts",
    "**/dist/",
    ".impeccable/",
    ".claude/",
  ]),
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  {
    files: ["**/*.{ts,tsx,mts,mjs}"],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    ...nextCoreWebVitals,
    files: [`${catalogueSite}/**/*.{ts,tsx,mts,mjs}`],
    rules: nextRulesAsErrors,
  },
  {
    files: ["**/*.{ts,tsx,mts,mjs}"],
    plugins: {
      unicorn,
      bottega: bottegaPlugin,
    },
    rules: {
      "bottega/no-comments": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": true,
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-check": true,
        },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      "padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: "block-like", next: "*" },
      ],
      "unicorn/name-replacements": "error",
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
    },
  },
  {
    files: ["packages/ui/src/**"],
    rules: {
      "bottega/no-avoided-glossary-words": [
        "error",
        { terms: enforcedAvoidedTerms },
      ],
    },
  },
  {
    files: [`${catalogueSite}/app/**`],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "Program > :not(ExportNamedDeclaration[source], ExportAllDeclaration)",
          message:
            "A file under app/ only re-exports from src/. Write the code in src/ and re-export it here.",
        },
      ],
    },
  },
  prettierConfig,
);
