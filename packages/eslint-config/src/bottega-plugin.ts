import type { CompatiblePlugin } from "typescript-eslint";
import { noAvoidedGlossaryWords } from "./no-avoided-glossary-words";
import { noComments } from "./no-comments";

const bottegaPluginWithRules = {
  meta: { name: "bottega" },
  rules: {
    "no-comments": noComments,
    "no-avoided-glossary-words": noAvoidedGlossaryWords,
  },
};

export const bottegaPlugin: CompatiblePlugin = bottegaPluginWithRules;
