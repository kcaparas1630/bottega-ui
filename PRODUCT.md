# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript, for the web. Chosen by the user.

React 19 or newer and Tailwind CSS v4 or newer are required in the host app. A host app without Tailwind is told how to install it; the package does not work around its absence.

The host app adds one import of the package's stylesheet, which carries the tokens and tells Tailwind to scan the package.

The project is its own git repository, `kcaparas1630/bottega-ui` on GitHub, public from the start. It is a Bun workspace with two parts: the package, and the catalogue site built in Next.js.

The catalogue site is the first app that uses the package. A small install test also lives in this repo: a fresh Next.js app that installs the built package the way a stranger would, run automatically before every release to prove the stylesheet import, the Tailwind scan and the eject command work. There is no second repository until a real app needs the package.

Folder structure inside the package:

- One folder per family. The base component sits in it, with variants as a setting on that one component.
- Each treatment and each distinct member of a family is a slice in its own sub-folder, such as `button/magnetic/` or `button/icon/`. A slice is the unit that gets ejected.
- Imports go one way only: tokens, then behaviour layer, then primitives, then patterns, then sections.

The catalogue site uses a feature-sliced folder layout, creating only the layers it needs.

Code style and repo tooling are copied from the author's Household-Purchase-Ledger repo, with these changes:

- Its boundary rules are rewritten for this project's layers and slices.
- Its database, API layer and environment-variable rule are dropped.
- Jest stays for unit tests, and a browser test tool is added for the keyboard, accessibility-scan and screenshot checks.
- The catalogue site uses that repo's layer names: setup, screens, widgets, features, shared.

The no-comments rule is kept, so ejected source arrives without comments and the catalogue page carries the explanation.

Work comes from GitHub issues: each tranche is a large issue split into small sub-issues, roughly one per slice. Plans and specs are not written to files in the repo. A separate prototype branch holds experiments and is never merged to main.

Build tooling for the package is delegated to the agent: the author left the choice open because host apps never see it and it is easy to change. Not yet chosen.

## Users

The author first: one developer working across their own projects, who reaches for this package when starting or extending an app so that UI already built once does not get rebuilt.

Other developers second, and later: once the author is satisfied with the package it is publicised for developers building their own designs. Until then it is not promoted.

Host developers customise components with their own coding agent. The product does not run or host an agent.

## Product Purpose

A versioned package of React components that are deliberately designed rather than default-looking: the goal is to avoid the generic, AI-generated look now widespread on the web. Three qualities carry that goal: accessibility, a design that is its own, and motion.

Success is the author's apps depending on the package and picking up improvements through an upgrade, and those apps not looking like every other generated site.

## Positioning

Built for the author's own apps first and opened to others only once it meets the author's bar. Installed as a package that apps upgrade by default, with a per-component way to take ownership of the source when a host app needs more than the package exposes.

## Operating Context

- Installed into React apps that use Tailwind CSS. The author's current apps are Next.js.
- Consumed by several of the author's projects at once, so one release reaches all of them.
- Changes arrive in host apps through version upgrades.
- Browsed on a catalogue site before and during use.
- Edited, when ejected, by the host developer's own coding agent working from instructions the product ships.

## Capabilities and Constraints

The product has two parts:

1. **The styled package and its catalogue site.** Styled components, installed and upgraded, and a site where they are browsed.
2. **Ejection with agent instructions.** A way to copy a styled component's source into a host app, plus an instruction file that tells a coding agent how to theme, eject and edit components without breaking accessibility or motion.

The catalogue is planned and built in tranches, primitives first:

1. **Primitives:** families of buttons, lists, steppers, forms, form inputs, carousels and similar self-contained components.
2. **Patterns:** composed pieces such as auth forms, data tables, navigation shells, settings layouts, empty states.
3. **Sections:** heroes, feature grids, pricing blocks, footers for landing pages and portfolios.
4. **Motion and 3D pieces:** choreographed, scroll-driven and WebGL/three.js components.

Patterns and sections are not built until the primitives they are made of exist.

The first tranche is ten primitives, chosen because together they build the two compositions (a checkout stepper and a settings form):

- Button family
- Field (label, help text, error message), text input, textarea
- Checkbox, radio group, switch
- Select
- Stepper
- List: display rows with optional actions and optional selection. Not a data table.
- Carousel

The second tranche is the overlay, navigation and content primitives: dialog, popover, tooltip, tabs, accordion, toast, combobox, menu, sheet, breadcrumbs, pager, code block and a simple table for showing data. It also lets Button render as a link and adds its link variant.

The third tranche is further primitives from shadcn/ui's list that neither tranche above names: badge, separator, avatar, skeleton, progress, slider, toggle, toggle group, one-time-code input, kbd, date picker.

shadcn/ui's component list is the reference for which primitives the catalogue eventually contains. It is a list of what to build and nothing more: its look, its code and its API are not taken from it.

The house design language is settled first, in DESIGN.md with tokens and motion tokens, and proven on three components (button, field with text input, stepper) before the other seven are built.

Design:

- There is one house design language. Every styled component shares it.
- Within a family, variants differ in role or emphasis, and treatments are expressive renderings. Treatments draw from the same tokens as everything else.
- Several complete, separate looks were considered and not chosen. Tokens are structured so a second one stays possible later.

Release gate. AI slop is a look, words or page structure made of defaults nobody chose (GLOSSARY.md), and every component must pass five checks before release:

1. No reflex look: it breaks nothing on the ban list below.
2. Every state is designed: hover, keyboard focus, pressed, disabled, loading, invalid, empty, long text.
3. Motion has a reason: each animation explains a state change, and nothing loops for decoration.
4. It passes the tools: Impeccable's critique and detector, plus accessibility checks.
5. It holds up next to its neighbours in a composition.

The ban list, applied on top of whatever Impeccable's detector flags:

1. Multi-hue gradients (purple to blue and similar) as a fill for buttons, text or backgrounds.
2. Gradient text.
3. Glass cards: blur, translucent white and a thin border.
4. One large radius and one soft shadow applied to everything.
5. Glow or neon shadows, and decorative blobs or mesh-gradient backgrounds.
6. A typeface used because it was the default.
7. The shadcn default look left unchanged.
8. Emoji as icons, and a sparkle icon for anything involving AI.
9. Fade-up-on-scroll as the default entrance, and one duration and easing used for every animation.
10. Hover that only changes opacity, and a focus ring left at the browser or framework default.

A treatment may break one of these on purpose, but only with a written reason on its catalogue page.

The checkable parts of the gate are automated and must pass before a release: behaviour tests for keyboard and focus on every component, automated accessibility scans of every catalogue page, and screenshot comparisons of every state. The three components built without Base UI also get a manual screen-reader pass.

Catalogue site:

- One page per family, showing every variant, treatment and state, with the source and how to eject it.
- A set of hand-built compositions, such as a checkout stepper and a settings form.
- A drag-and-drop canvas is a later idea, not part of the first version.

Publishing:

- Versions are published to npm as 0.x from the start, without announcement.
- 1.0 marks the point where the author is satisfied; the package is publicised then, and breaking changes cost a major version from then on.
- Every change carries a changelog note, and merging to the main branch publishes the new version to npm automatically.
- The catalogue site is hosted on Vercel.

Customisation follows a ladder, each rung tried before the next:

1. Tokens: colour, type, radius, density, opacity, motion.
2. Variants and props.
3. Class and slot overrides on parts of a component.
4. Eject.

Matching a host app's theme must always be possible on rungs 1 to 3. If a theme change forces an eject, the token set is at fault.

Ejecting uses the existing shadcn command-line tool: the catalogue site publishes each styled component in the format that tool reads, so ejecting is one command and the project maintains no tool of its own.

An ejected component stops receiving design and motion updates. It keeps receiving behaviour and accessibility fixes, because the behaviour layer stays in the package.

Motion:

- Every component has motion built in by default, drawn from one shared set of motion tokens.
- The core package animates with CSS only and adds no animation library.
- Choreographed and scroll-driven pieces use GSAP, which is an optional peer dependency behind a separate entry point.

Constraints:

- Components must work inside Next.js, including alongside React Server Components.
- Accessible behaviour is built on Base UI rather than written from scratch. Base UI has no stepper, carousel or selectable list, so those three are built in this project.
- Base UI is a hidden dependency. Host apps and ejected components import from this package, never from Base UI directly, so it can be replaced.
- The behaviour layer is internal structure. It is not offered as a public unstyled API for building visuals from scratch; its one public entry point exists for ejected components (ADR 0007).
- Component source is plain, readable TypeScript so that an ejected copy can be linted and edited under the host app's own rules. Conforming it to those rules is the host's job.
- The installed package is the default. A browse-only gallery was considered and not chosen.

Open decisions:

- What the house design language is. It is designed from scratch, not taken from any existing project.
- Which real app of the author's adopts the package first.

## Brand Commitments

The package is named `bottega-ui`, unscoped. Chosen by the author; the `@bottega` npm scope was already taken. It is unrelated to the author's older Bottega project, which is no longer being developed; that project's look, components and conventions are not a reference for this one.

## Licence

MIT.

## Evidence on Hand

None. The repository was empty when this record was written: no components, no documentation, no published package, no usage data.

Future work must not fabricate download counts, adopters, testimonials, benchmarks, or a list of projects using the package.

## Product Principles

1. **Primitives before compositions.** The catalogue is planned, but a pattern or section is only built from primitives that already exist.
2. **A release is a contract.** Several apps depend on one source, so a breaking change is deliberate and visible in the version, never a side effect.
3. **Assume React and Tailwind and nothing more.** Anything else about the host app is not given.
4. **Heavy pieces stay optional.** An app that only needs a button should not pay for GSAP or three.js.
5. **Public means legible to a stranger.** The author is the first audience, but names, the README, and the API still have to make sense to someone who has never seen the author's projects.
6. **Nothing ships by default.** Every visible and moving detail is a decision someone made, not what a tool produced when nobody chose.
7. **Theme without ejecting.** Tokens, props and overrides come first; ejecting is the last rung, never the way to change a colour.

## Accessibility & Inclusion

WCAG 2.2 AA is the stated bar for every component. A user's reduced-motion preference is honoured everywhere without the host app opting in.
