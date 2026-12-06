---
"bottega-ui": minor
---

Add CodeBlock and the `bottega-ui/highlight` entry point. `<CodeBlock code={code} language="tsx" />` shows code under a header with its language and a Copy button that says Copied and announces it. `lineNumbers`, `startLine`, `highlightedLines`, `addedLines`, `removedLines` and `changes` number lines, mark them, and count added and removed lines in the header. Colour comes from `highlightCode(code, language)`, on the server or in the browser, or from `useHighlightedCode` in a client component, passed as `colouredLines`. Highlighting uses Shiki, an optional peer dependency: install `shiki` to colour code.
