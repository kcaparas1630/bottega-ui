# Tailwind CSS v4 is required in the host app

The package styles its components with Tailwind classes and requires the host app to run Tailwind CSS v4 or newer, with React 19 or newer. The host adds one import of the package's stylesheet, which carries the tokens and tells Tailwind to scan the package. We chose this because every app the author builds already uses Tailwind v4, host developers and their coding agents can override and edit components in the same utility classes they already write, and it is the route Tailwind's maintainers document for packaged components.

## Considered Options

- **Self-contained plain CSS, no Tailwind requirement.** Rejected by the author: the package would work in any React app, but hosts could not adjust components in the styling system they already use, and ejected source would be in a different idiom from the rest of the host's code.
- **Shipping precompiled Tailwind CSS.** Rejected: Tailwind's maintainers give no guidance for it, and when the host also runs Tailwind it risks duplicated theme and utility output and ordering conflicts.
- **Supporting Tailwind v3 as well.** Rejected: two styling systems to maintain for one older project.

## Consequences

- A host app without Tailwind must install it first. The package does not work around its absence.
- Every release is tied to Tailwind's major version; a Tailwind v5 would need a compatibility decision.
- Class names in the package must be complete static strings, because Tailwind finds them by scanning source text.
- The browser floor is Tailwind v4's: Chrome 111, Safari 16.4, Firefox 128.
