# Ejected components import behaviour and tokens through two public entry points

ADR 0001 says an ejected component keeps taking its behaviour from the package, so accessibility fixes still reach it. PRODUCT.md says the behaviour layer is not offered as a public unstyled API. A copied styled slice therefore needs some public way to import the behaviour layer and the class merging it is drawn with, or it cannot be ejected at all.

The package exports two narrow entry points for this: `@bottega/ui/behaviour` and `@bottega/ui/tokens`. Inside the package, every styled slice imports anything outside its own family through `@bottega/ui`, `@bottega/ui/behaviour` or `@bottega/ui/tokens`, never by a relative path, so the source in this repository is exactly the source a host app receives when it ejects. dependency-cruiser enforces that. The repository's own type-check and browser tests map these names to `src/`; the host tests and installed host apps resolve them to `dist/`.

## Considered Options

- **Ejecting copies the behaviour too.** Rejected: an ejected component would stop receiving behaviour and accessibility fixes, which ADR 0001 promises it keeps.
- **Relative imports, rewritten by the eject tooling later.** Rejected: nothing would prove ejection works until that tooling exists, and every component built before it would need reworking.
- **One public entry point exporting everything.** Rejected: it would advertise the behaviour layer to every host as an API, which PRODUCT.md rules out.

## Consequences

- The two entry points are public in the semver sense: breaking them costs a major version, because ejected copies depend on them.
- The catalogue site documents them only in the eject instructions, never as a way to build visuals from scratch.
- A styled slice that reaches another family, such as a pattern using a primitive, imports it from `@bottega/ui`.
