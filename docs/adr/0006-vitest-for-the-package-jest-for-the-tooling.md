# Vitest tests the package; Jest stays for the tooling

PRODUCT.md planned Jest for unit tests and a separate browser tool for keyboard, accessibility and screenshot checks. The package's tests now all run in Vitest: its browser mode drives a real Chromium through Playwright, and its Node mode runs the checks that need no browser, such as compiling a host's stylesheet with Tailwind's own compiler. Jest keeps the tests for our own tooling (lint rules, scripts), which it already ran.

We chose this because Tailwind's compiler is published as an ES module only, and Jest on Node 22 cannot load an ES module through `require`, so the stylesheet check could not run in Jest at all. Vitest's browser mode was already the chosen browser tool, so one runner covers every test of the package.

## Considered Options

- **Jest for the stylesheet check, with Jest's experimental ES module mode.** Rejected: it needs every transform and mock path to run in that mode, for one test.
- **Moving the tooling tests to Vitest too.** Rejected for now: they work, and nothing in them needs changing.
- **Waiting for Node 24, where Jest loads ES modules natively.** Rejected: `engines` pins Node 22.

## Consequences

- `bun run test` runs both: `test:tooling` (Jest) and `test:package` (Vitest).
- Jest ignores `packages/ui/`, and Vitest's projects include only that package. ADR 0008 moved the lint rules into `packages/eslint-config/`, where Jest still runs them as tooling tests.
