import {
  type CodeLanguage,
  type CodeToken,
  type HighlightedLine,
  isCodeLanguage,
  plainLines,
} from "bottega-ui/behaviour";
import type {
  HighlighterCore,
  LanguageRegistration,
  ThemeRegistration,
} from "shiki/core";

type Grammar = { default: LanguageRegistration[] };

const grammars: Record<CodeLanguage, () => Promise<Grammar>> = {
  bash: () => import("shiki/langs/bash.mjs"),
  csharp: () => import("shiki/langs/csharp.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  rust: () => import("shiki/langs/rust.mjs"),
  shell: () => import("shiki/langs/shellscript.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
};

const shikiBold = 2;

const plainText = "var(--color-sign-ink)";

const codeColours = {
  keyword: "var(--color-code-keyword)",
  string: "var(--color-code-string)",
  function: "var(--color-code-function)",
  type: "var(--color-code-type)",
  number: "var(--color-code-number)",
  comment: "var(--color-code-comment)",
  punctuation: "var(--color-code-punctuation)",
  tag: "var(--color-code-tag)",
};

const houseTheme: ThemeRegistration = {
  name: "bottega",
  type: "light",
  colors: {
    "editor.foreground": plainText,
    "editor.background": "var(--color-panel-white)",
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: codeColours.comment },
    },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "variable.language",
        "constant.language",
      ],
      settings: { foreground: codeColours.keyword, fontStyle: "bold" },
    },
    {
      scope: ["string", "string.quoted", "string.template"],
      settings: { foreground: codeColours.string },
    },
    {
      scope: ["entity.name.function", "support.function"],
      settings: { foreground: codeColours.function },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "support.type",
        "support.class",
        "entity.other.attribute-name",
        "meta.object-literal.key",
        "support.type.property-name",
      ],
      settings: { foreground: codeColours.type },
    },
    {
      scope: ["constant.numeric"],
      settings: { foreground: codeColours.number },
    },
    {
      scope: ["entity.name.tag", "support.class.component"],
      settings: { foreground: codeColours.tag, fontStyle: "bold" },
    },
    {
      scope: ["punctuation", "meta.brace", "keyword.operator"],
      settings: { foreground: codeColours.punctuation },
    },
    {
      scope: ["markup.heading", "markup.bold"],
      settings: { fontStyle: "bold" },
    },
    {
      scope: ["markup.inserted"],
      settings: { foreground: codeColours.string },
    },
    {
      scope: ["markup.deleted"],
      settings: { foreground: codeColours.tag },
    },
  ],
};

let highlighter: Promise<HighlighterCore> | undefined;

async function startHighlighter() {
  const { createHighlighterCore } = await import("shiki/core");
  const { createJavaScriptRegexEngine } =
    await import("shiki/engine/javascript");

  return createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    themes: [houseTheme],
    langs: [],
  });
}

function asToken(content: string, color?: string, fontStyle?: number) {
  const coloured: CodeToken = { content };

  if (color !== undefined && color.toLowerCase() !== plainText) {
    coloured.color = color;
  }

  if (fontStyle !== undefined && (fontStyle & shikiBold) === shikiBold) {
    coloured.bold = true;
  }

  return coloured;
}

export async function highlightCode(
  code: string,
  language?: CodeLanguage | (string & {}),
): Promise<HighlightedLine[]> {
  if (language === undefined || !isCodeLanguage(language)) {
    return plainLines(code);
  }

  highlighter ??= startHighlighter();

  const ready = await highlighter;
  const grammar = await grammars[language]();
  const languageName = grammar.default.at(-1)?.name ?? language;

  if (!ready.getLoadedLanguages().includes(languageName)) {
    await ready.loadLanguage(...grammar.default);
  }

  const { tokens } = ready.codeToTokens(code, {
    lang: languageName,
    theme: "bottega",
  });

  return tokens.map((line) =>
    line.map((part) => asToken(part.content, part.color, part.fontStyle)),
  );
}
