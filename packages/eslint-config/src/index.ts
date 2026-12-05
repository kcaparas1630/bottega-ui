import { readFileSync } from "node:fs";
import prettierConfig from "eslint-config-prettier";
import { defineConfig } from "eslint/config";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";
import { bottegaPlugin } from "./bottega-plugin";
import { readAvoidedTerms } from "./read-avoided-terms";

export interface BottegaConfigOptions {
  tsconfigRootDir: string;
  glossary: {
    path: string;
    files: string[];
    notEnforcedYet?: string[];
  };
}

const sourceFiles = ["**/*.{ts,tsx,mts,mjs}"];

export function defineBottegaConfig({
  tsconfigRootDir,
  glossary,
}: BottegaConfigOptions) {
  const notEnforcedYet = glossary.notEnforcedYet ?? [];
  const enforcedAvoidedTerms = readAvoidedTerms(
    readFileSync(glossary.path, "utf8"),
  ).filter((term) => !notEnforcedYet.includes(term));

  return defineConfig(
    {
      linterOptions: {
        noInlineConfig: true,
        reportUnusedDisableDirectives: "error",
        reportUnusedInlineConfigs: "error",
      },
    },
    {
      files: sourceFiles,
      extends: [tseslint.configs.strictTypeChecked],
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir,
        },
      },
    },
    {
      files: sourceFiles,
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
          { blankLine: "always", prev: ["const", "let"], next: "expression" },
          { blankLine: "always", prev: "expression", next: ["const", "let"] },
        ],
        "unicorn/name-replacements": "error",
        "unicorn/filename-case": ["error", { case: "kebabCase" }],
      },
    },
    {
      files: glossary.files,
      rules: {
        "bottega/no-avoided-glossary-words": [
          "error",
          { terms: enforcedAvoidedTerms },
        ],
      },
    },
    prettierConfig,
  );
}
