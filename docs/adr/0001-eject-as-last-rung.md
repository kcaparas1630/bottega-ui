# Ejecting a component is allowed, as the last rung

The package was first defined as install-and-upgrade only, with copy-in source explicitly rejected, so that one release reaches every host app. We now allow a host app to eject a single styled component: its source is copied into the host, which owns and edits that copy, while behaviour and accessibility still come from the package. We did this because a package can never expose every change a host needs (different markup, a design no token expresses, or code that must follow the host's own lint rules), and without a way out the only alternative is abandoning the package for that component.

## Considered Options

- **Package only.** Rejected: hosts hit a wall the moment tokens, props and overrides are not enough.
- **Copy-in for everything (the shadcn/ui model).** Rejected: design and motion updates would never reach any host, which is the reason the package exists.
- **A public unstyled API so hosts build their own visuals.** Rejected for now: it doubles the surface to document and keep stable, and Base UI already serves that need.

## Consequences

- An ejected component stops receiving design and motion updates. It still receives behaviour and accessibility fixes.
- The styled source must be plain, readable TypeScript that imports behaviour from the package, because it will be read and edited outside this repo.
- Theme changes must never require ejecting. If one does, the token set is wrong.
