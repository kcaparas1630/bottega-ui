# Code highlighting uses Shiki, as an optional peer behind its own entry point

The code block shows code in colour, in many languages, with TSX drawn correctly. Every component library we compared ships Shiki for this: shadcn/ui, Vercel AI Elements and HeroUI Pro use only Shiki, and Chakra UI and Mantine offer Shiki or highlight.js and recommend Shiki. Shiki is also the heaviest choice we measured: about 53 KB gzipped for its core and 15 KB for the TSX grammar, against about 11 KB for highlight.js with TypeScript.

So the package highlights with Shiki, kept out of everything else. `CodeBlock` itself has no dependency on a highlighter: it draws a string, or the lines it is given. Highlighting lives in a third public entry point, `bottega-ui/highlight`, which exports `highlightCode` for the server or the browser and `useHighlightedCode` for a client component. Shiki is an optional peer dependency, so a host that never shows highlighted code never installs it. The highlighter uses Shiki's JavaScript regex engine, so no WebAssembly loads, and it loads each language's grammar the first time a block uses it. Its colours are CSS variables from the tokens, so a host re-themes code like everything else.

## Considered Options

- **highlight.js through lowlight.** Rejected as the only engine: about a sixth of the size, but JSX props and method calls come out uncoloured, and TSX is what the catalogue site and the author's sites show most.
- **Both engines, chosen by the host through an adapter, as Chakra UI and Mantine do.** Rejected for now: a second code path to test for a need nobody has yet.
- **Shiki as a normal dependency of the main entry point.** Rejected: every host would install and could bundle it, including hosts with no code to show.
- **A highlighter written for the package.** Rejected: eighteen grammars (the seventeen agreed plus `shell`, which Kent listed first) is a project of its own.

## Consequences

- `bottega-ui/highlight` is public in the semver sense, like `bottega-ui/behaviour` and `bottega-ui/tokens`.
- A host that renders on the server highlights there and sends coloured HTML, so its visitors download no highlighter. A host that renders in the browser shows plain code until the grammar arrives.
- Adding a language is one line in the highlighter's grammar list and one in `CodeLanguage`.
