import path from "node:path";
import { defineBottegaConfig } from "@kcaparas1630/eslint-config-bottega";
import nextPlugin from "@next/eslint-plugin-next";
import { defineConfig, globalIgnores } from "eslint/config";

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
  defineBottegaConfig({
    tsconfigRootDir: import.meta.dirname,
    glossary: {
      path: path.join(import.meta.dirname, "GLOSSARY.md"),
      files: ["packages/ui/src/**"],
      notEnforcedYet: [
        "block",
        "canvas",
        "copy-paste",
        "core",
        "effect",
        "element",
        "group",
        "look",
        "module",
        "review",
        "set",
        "slice",
        "style",
        "sub-component",
        "template",
        "theme",
        "type",
        "widget",
      ],
    },
  }),
  {
    ...nextCoreWebVitals,
    files: [`${catalogueSite}/**/*.{ts,tsx,mts,mjs}`],
    rules: nextRulesAsErrors,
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
);
