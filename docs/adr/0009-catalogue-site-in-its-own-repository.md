# The catalogue site lives in its own repository

ADR 0005 put the catalogue site in this workspace and rejected a separate repository. The site was built in `kcaparas1630/bottega-ui-site` instead, so this repo's site rules checked a folder that does not exist and cost every session context, while the site copied them by hand.

- The site's layer rules, its re-export-only `app/` rule and its reviewer principles live in the site's repository, next to that repository's ADR 0001.
- This repo keeps only the package's rules. The lint rules both repos share come from the shared lint config (ADR 0008).
- The site still uses the package the way a host app does, through `bottega-ui` and its entry points.

## Considered Options

- **Keep the site rules here in case the site moves back.** Rejected: rules that check nothing still cost every reader, and the site repo already enforces its own.

## Consequences

- The workspace holds only `packages/`.
- PRODUCT.md's description of one repository with two parts is out of date; #93 tracks it.
