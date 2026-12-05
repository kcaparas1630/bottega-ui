# The lint rules ship as their own package

The catalogue site moved to its own repository and copied this repo's `no-comments` rule by hand. It never got the glossary-word rule, and the copy drifted. This decides that the custom rules and the rule set bottega-ui lints with live in one package, `@kcaparas1630/eslint-config-bottega` in `packages/eslint-config/`, which every repo built with bottega-ui installs and extends.

- The package exports `defineBottegaConfig`. A repo passes its own `tsconfig` folder, its own GLOSSARY.md and the files the glossary-word rule checks.
- This repo extends it by name, like any other repo, so there is one source.
- It is built to `dist`, and lint reads it from there. `bun install` and `bun run lint` build it first, so a change to a rule takes effect at once.
- It stays private until Kent decides to publish it. Publishing means removing `"private": true` and adding a changeset.

## Considered Options

- **An entry point of `bottega-ui`.** Rejected: every host app would install ESLint plugins it never uses.
- **Keeping the rules here and copying them to each repo.** Rejected: the copy already drifted once.
- **Loading the package's TypeScript source instead of a build.** Rejected: a repo whose ESLint config is plain JavaScript could not load it.

## Consequences

- The workspace has two packages, `bottega-ui` and the lint config. This changes ADR 0006's last consequence: Jest ignores `packages/ui/` only, and runs the lint config's tests as tooling tests.
- A rule change reaches another repo on its next install, once the package is published.
