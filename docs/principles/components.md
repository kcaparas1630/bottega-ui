---
description: What a styled component must be before it is released. Read before drawing, animating or giving states to a styled component.
applies-to: packages/ui/src/primitives, packages/ui/src/patterns, packages/ui/src/sections
---

# Components

The release gate and the ban list are in `PRODUCT.md` and the house design language is in `DESIGN.md`. They are not repeated here. What tools check, the accessibility scan and the screenshot comparison, is in their configs.

An Impeccable critique produces one batch of fixes, and the next critique runs only once those fixes are merged. Critique a family's catalogue page, never a prototype.

## Every state is designed

**We want**: hover, keyboard focus, pressed, disabled, loading, invalid, empty and long text each drawn on purpose and shown on the family's catalogue page.
**We don't want**: a state left to the browser, to Base UI's default, or to whatever the other states happen to produce.
**Checked by**: the review agent and Impeccable's critique.

## Motion explains a change of state

**We want**: each animation tied to a state change, with its duration, easing and distance drawn from the motion tokens, and a reduced-motion version that keeps the meaning.
**We don't want**: decoration that loops, one duration and easing for everything, or a reduced-motion version that only removes the animation and loses what it said.
**Checked by**: the review agent.

## The core package animates with CSS only

**We want**: transitions on Base UI's enter and exit states and on the component's own data attributes.
**We don't want**: JavaScript-driven animation in a primitive, pattern or section.
**Checked by**: the review agent.

## It holds up next to its neighbours

**We want**: a component judged inside at least one composition before it is released.
**We don't want**: a component judged only on its own page.
**Checked by**: Kent, on the catalogue site.

## A broken ban has a reason

**We want**: a treatment that breaks an item of the ban list on purpose to say which one and why on its catalogue page.
**We don't want**: a ban broken with no reason, or a reason that is only "it looks good".
**Checked by**: the review agent.
