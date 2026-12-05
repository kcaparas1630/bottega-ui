---
description: How the package's layers, families and slices are shaped. Read before adding or changing anything under packages/ui.
applies-to: packages/ui
---

# Package

Only rules that need a reviewer's judgment are written here. Layer order, sibling slices, cycles, the Base UI boundary and the ban on animation libraries are enforced by dependency-cruiser, and catch-all folder names by `bun run folder-names`. None of them is repeated.

## The behaviour layer is deep

**We want**: a behaviour module that hides a keyboard model, focus management and screen-reader semantics behind a small API named in glossary words.
**We don't want**: a module that only renames Base UI's exports, or an API that shows which foundation sits underneath. If swapping Base UI would change a styled component's code, the behaviour layer leaks.
**Checked by**: the review agent.

## A slice can be ejected alone

**We want**: a slice whose source reads as plain TypeScript, imports behaviour and tokens only through the package's public entry points, and still works when copied into a host app by itself.
**We don't want**: a slice that reaches into another slice, into a private file of the package, or into something only this repo's build provides.
**Checked by**: the review agent, and the install test once it exists.

## A family has one base component

**We want**: variants as a setting on the family's base component, and a slice only for a treatment or a distinct member with its own code, such as an icon button.
**We don't want**: a slice for a variant, or a variant prop that switches between what are really two components.
**Checked by**: the review agent.

## Theme without ejecting

**We want**: every visible and moving value a host might change reachable through tokens, props, or class and slot overrides.
**We don't want**: a hard-coded colour, radius, duration or easing in a component, or a change a host can make only by ejecting.
**Checked by**: the review agent.

## Class names are whole strings

**We want**: every Tailwind class written out in full in the source, so Tailwind's scan of the package finds it (ADR 0002).
**We don't want**: a class built by joining pieces of a name, such as `` `bg-${tone}` ``.
**Checked by**: the review agent.

## A release is a contract

**We want**: a breaking change to a public export, prop, token or slot made on purpose, with a changelog note that says so.
**We don't want**: a breaking change as a side effect, or a public export added for one caller's convenience.
**Checked by**: the review agent.

## A seam needs two adapters

**We want**: an abstraction only where two real implementations exist.
**We don't want**: an option, slot or layer added for a second use nobody has written.
**Checked by**: the review agent.
