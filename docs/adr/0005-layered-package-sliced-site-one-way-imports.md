# A layered package, a feature-sliced catalogue site, imports one way

Superseded in part by ADR 0009: the catalogue site moved to its own repository, which now holds its layers and their rules. The package half of this record stands.

The package and the catalogue site have boundaries that matter: Base UI must stay hidden (ADR 0003), a slice must be ejectable on its own (ADR 0001), and the core package must stay free of animation libraries. This decides the structure that makes those true and has tools enforce it, so the architecture does not depend on anyone remembering it. It follows ADR 0008 of the author's Household-Purchase-Ledger repo, with its database and API layers dropped.

One Bun workspace with two parts:

- `packages/ui/` is the package, `bottega-ui`. Its `src/` has one folder per layer, bottom to top: `tokens`, `behaviour`, `primitives`, `patterns`, `sections`. A layer imports only the layers below it.
- Inside a component layer there is one folder per family. The base component sits at the family's root, with variants as a setting on it. Each treatment and each distinct member is a slice in its own sub-folder, such as `button/magnetic/`. A slice never imports a sibling slice.
- Only `behaviour` imports Base UI. Nothing in the package imports GSAP or three.js until the optional motion entry point is decided.
- The catalogue site is built in Next.js. `app/` holds routes only, each re-exporting from `src/`. `src/` is organised by Feature-Sliced Design with the layers `setup`, `screens`, `widgets`, `features` and `shared`. A slice is imported only through its `index.ts`, never imports a sibling, and keeps its files in segments.
- The catalogue site uses the package the way a host app does: through `bottega-ui` and its published entry points, never through a path into `packages/ui/`, and never through Base UI.

There are no cycles. dependency-cruiser fails the build on any violation.

## Considered Options

- **Separate repositories for the package and the site.** Rejected in PRODUCT.md: there is no second repository until a real app needs the package. Reversed by ADR 0009.
- **Folders by technical kind (components, hooks, styles).** Rejected because a slice would be spread across folders and could not be ejected as one unit.
- **Feature-Sliced Design's own layer names and linter.** Rejected for the same reason as in the ledger: `app` and `pages` collide with Next.js's `app/` folder, and every rule needed is an import rule dependency-cruiser already checks.
- **An `entities` layer in the catalogue site.** Rejected: the site shows components, not domain records, so it has nothing for that layer to hold.

## Consequences

- An import that crosses a boundary is a build failure, never a style preference.
- The catalogue site breaks the same way a host app would if the package's public entry points are wrong.
- When the GSAP entry point arrives, its boundary is added here and to dependency-cruiser in the same change.
