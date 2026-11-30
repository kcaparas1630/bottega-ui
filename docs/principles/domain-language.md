---
description: How things are named. Read before naming a component, prop, token, slot, type, function, file or catalogue page.
applies-to: everything
---

# Domain language

Only rules that need a reviewer's judgment are written here. Abbreviations, file-name case and the glossary's Avoid words in the package are enforced by lint and are not repeated.

## Code speaks the glossary

**We want**: every name for a domain thing, in code, in tokens, on the catalogue site and in the instructions shipped to host agents, to be the exact term in `GLOSSARY.md`.
**We don't want**: a word from a term's Avoid list, or a second word for something the glossary already names.
**Checked by**: the review agent.

## The glossary gets a word first

**We want**: a new domain word added to `GLOSSARY.md` in the same pull request that first uses it.
**We don't want**: a domain word that exists only in code.
**Checked by**: the review agent.

## A name tells the truth

**We want**: a name that says what the thing is or does, so that no comment is needed. Functions are a verb with a glossary noun, such as `ejectSlice` or `readMotionToken`. Props name what a host app means, not how the component draws it.
**We don't want**: names that say nothing (`handle`, `process`, `data`, `util`, `manager`), or that promise more or less than the code does.
**Checked by**: the review agent.

## A public name is legible to a stranger

**We want**: every exported component, prop, token and slot name to make sense to a developer who has never seen the author's other projects.
**We don't want**: a name that leans on context only this repo's issues or the author's apps provide.
**Checked by**: the review agent.
