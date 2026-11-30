---
description: How the catalogue site is sliced. Read before adding or changing anything under apps/catalogue-site.
applies-to: apps/catalogue-site
---

# Catalogue site

Only rules that need a reviewer's judgment are written here. Layer order, entry points, sibling imports, the re-export-only `app/` folder and the ban on reaching into the package are enforced by dependency-cruiser and lint and are not repeated.

## The site is a host app

**We want**: the site to render styled components exactly as a host app would, through the package's public entry points and with the host's one stylesheet import.
**We don't want**: a style, token or behaviour that exists only on the site to make a component look right there.
**Checked by**: the review agent.

## The site decides nothing about a component

**We want**: a catalogue page that shows the component's variants, treatments and states, its source and how to eject it.
**We don't want**: a component's design or behaviour patched on the site, or a state the package does not have shown as if it did.
**Checked by**: the review agent.

## Each layer has one job

**We want**: a feature slice that handles one visitor action, such as copying the eject command or switching a state; a widget that combines several features into a block, such as a family's state grid; and a screen that arranges them into one page.
**We don't want**: a feature that is really a screen, or a widget created for a block used by one feature.
**Checked by**: the review agent.

## A slice is split by purpose

**We want**: a slice's files in segments named for what they are for: `ui/` for what is drawn, `model/` for the hooks behind a visitor's action, and `lib/` for helpers only that slice uses. A slice has only the segments it has files for.
**We don't want**: segments named for a technical kind, such as `components/` or `hooks/`.
**Checked by**: the review agent.

## Shared needs move down

**We want**: something two slices both need moved to the layer below them.
**We don't want**: the same code copied into two slices to get around the ban on sibling imports.
**Checked by**: the review agent.
