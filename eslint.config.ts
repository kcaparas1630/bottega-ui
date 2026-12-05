import path from "node:path";
import { defineBottegaConfig } from "@kcaparas1630/eslint-config-bottega";
import { defineConfig, globalIgnores } from "eslint/config";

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
);
