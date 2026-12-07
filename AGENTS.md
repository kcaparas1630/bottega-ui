# bottega-ui

Read these before writing code. They are the only prose in this repo; everything else is in the code, the tests and the tool configs.

- [GLOSSARY.md](GLOSSARY.md): what every domain word means. Use these words exactly.
- [PRODUCT.md](PRODUCT.md): who the package is for, the release gate and the ban list. Read before changing anything a host app sees.
- [DESIGN.md](DESIGN.md): the house design language and its tokens. Read before drawing or animating anything.
- [docs/adr/](docs/adr/): decisions already made and what was rejected. Do not work against one; propose a new one.
- [docs/principles/](docs/principles/): rules a reviewer checks. Read the file for the area you are touching:
  - [package.md](docs/principles/package.md): anything under `packages/ui`.
  - [components.md](docs/principles/components.md): drawing, animating or giving states to a styled component.
  - [domain-language.md](docs/principles/domain-language.md): naming anything.
  - [testing.md](docs/principles/testing.md): writing a test or changing a component's behaviour.
  - [product-and-design.md](docs/principles/product-and-design.md): changing PRODUCT.md or DESIGN.md.

## Commands

- `git lfs install --skip-repo`: once per machine. Screenshot baselines are stored with Git LFS; the repo's hooks upload them on push.
- `bun install`: install packages and the commit hook.
- `bun run check`: everything a pull request must pass.
- `bun run check:clean`: the same `bun run check` CI runs, on a fresh clone of the current commit. Run it before calling a CI or build change done.
- `bun run fix`: format and apply lint fixes. Run it before `bun run check`.
- `bun run format`
- `bun run lint`
- `bun run typecheck`
- `bun run boundaries`: dependency-cruiser.
- `bun run prose`: Markdown only in the allowed places.
- `bun run folder-names`: no catch-all layer, family or slice folder.
- `bun run build`: build `bottega-ui` and the shared lint config (ADR 0008) into each package's `dist`. `bun install` and `bun run lint` build the lint config first, because lint reads it from there.
- `bun run next-host-app`: build the Next.js host app in `packages/ui/tests/next-host-app`, whose page renders every component as a Server Component would, to prove each works in a server page. `bun run check` runs it after the build.
- `bun run test`: the tooling tests (Jest) and the package tests (Vitest, host and real-browser). `bun run test:tooling <path>` or `bunx vitest run <path>` inside `packages/ui` for one file.
- `bun run test:screenshots`: screenshot comparisons, inside Playwright's Linux Docker image so they match CI. Add `-- --update` to write new baselines. Needs Docker running.
- `bun run changeset`: add the changelog note every change carries.

## How work moves

- Work comes from a GitHub issue. Plans and specs are never written to files.
- An issue labelled `epic` is a tranche, or a coarse part of one. Kent splits it into sub-issues of one to three story points, roughly one per slice. Nobody builds an epic directly.
- Each epic has its own branch. Each sub-issue has one branch off it and one pull request into it.
- An epic's branch merges to `main` when all of its sub-issues are done.
- A fix to work in an open pull request is a commit on that pull request's branch, not a new issue.
- Tickets are built with `/implement`. The session that orchestrates the work runs its code review, since an agent it starts cannot start reviewers of its own.
- CI also reviews every pull request on the same two axes, Standards and Spec, and posts the review as a comment.
- Agents open pull requests and never merge them.
- Experiments live on the `prototype` branch, which is never merged to `main`. Nothing on it is evidence that a rule here has been met.

## Agent skills

### Issue tracker

Issues and specs live as GitHub issues in this repo, never as files. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels, unchanged. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Design

Impeccable owns `DESIGN.md` and `.impeccable/`. Run it for any change to what a styled component or the catalogue site looks like or how it moves.
