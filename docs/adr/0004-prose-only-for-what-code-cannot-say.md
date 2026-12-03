# Prose only for what code cannot say; code is comment-free

Prose that describes what code does goes stale, and a coding agent will trust the stale prose over the code. So prose is kept only for what code cannot say, in a fixed list of places, and source files carry no comments at all. This is the rule of the author's Household-Purchase-Ledger repo, kept here so that ejected source arrives without comments and the catalogue site carries the explanation instead.

Allowed prose:

- `GLOSSARY.md`: what the words mean.
- `PRODUCT.md`: who the package is for and what a design must keep true.
- `DESIGN.md` and `.impeccable/`: the house design language and the records Impeccable keeps to design against it.
- `.changeset/`: the changelog note each change carries, written by Changesets and turned into the changelog at release.
- `packages/ui/CHANGELOG.md`: what each released version changed, written by Changesets from those notes and shipped with the package.
- `docs/adr/`: why a decision was made and what was rejected.
- `docs/principles/`: rules that need a reviewer's judgment.
- `docs/agents/`: where agents find the issue tracker and its labels.
- `AGENTS.md` and `CLAUDE.md`: the index for agents.
- `README.md`: what this is and how to install it, for people.

Everything else is forbidden: architecture overviews, folder guides, per-family READMEs, API docs. How to use a component is shown on its catalogue page. Plans and specs are GitHub issues, never files, and are closed when their code is merged.

A rule that a tool enforces is written only in that tool's config. When a tool becomes able to check a rule in `docs/principles/`, the prose is deleted in the same change.

## Considered Options

- **Comments that explain why.** The usual advice. Rejected because "why" and "what" cannot be told apart by a tool, so the rule could not be enforced, and comments drift the same way documents do.
- **A spec document in the repo.** Rejected because it describes the future until the code exists and the past afterwards, and is wrong in between.
- **Keeping design records outside the repo.** Rejected because Impeccable reads `DESIGN.md` and `.impeccable/` from the repo on every run.

## Consequences

- Names carry the meaning comments would have. Abbreviations are banned and names use glossary words.
- A surprising piece of code cannot carry an explanation. It is isolated in a named function with a test whose title states the reason.
- There is no way to switch a lint or type rule off for one line. A wrong rule is changed for the whole repo.
- A treatment that breaks the ban list on purpose gives its reason on its catalogue page, not in its source.
- Text a host app or its agent reads at run time (prop descriptions, the shipped agent instructions) is part of the product, not a comment, and is required.
