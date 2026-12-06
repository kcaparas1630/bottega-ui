export const codeLanguageNames = {
  bash: "Bash",
  csharp: "C#",
  css: "CSS",
  diff: "Diff",
  go: "Go",
  html: "HTML",
  java: "Java",
  javascript: "JavaScript",
  json: "JSON",
  jsx: "JSX",
  markdown: "Markdown",
  python: "Python",
  rust: "Rust",
  shell: "Shell",
  sql: "SQL",
  tsx: "TSX",
  typescript: "TypeScript",
  yaml: "YAML",
} as const;

export type CodeLanguage = keyof typeof codeLanguageNames;

export type CodeToken = {
  content: string;
  color?: string | undefined;
  bold?: boolean | undefined;
};

export type HighlightedLine = CodeToken[];

export function plainLines(code: string): HighlightedLine[] {
  return code.split("\n").map((line) => [{ content: line }]);
}

export function isCodeLanguage(language: string): language is CodeLanguage {
  return Object.hasOwn(codeLanguageNames, language);
}
