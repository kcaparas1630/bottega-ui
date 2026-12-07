---
description: Where tests go and what makes one worth keeping. Read before writing or changing a test, or before changing a component's behaviour.
applies-to: packages/ui, packages/eslint-config, scripts
---

# Testing

Only rules that need a reviewer's judgment are written here.

## Behaviour is built test-first

**We want**: each keyboard, focus or state behaviour of a component to arrive with a test, written before the code, one test and one piece of code at a time.
**We don't want**: a behaviour added or changed with no test, or a batch of tests written before any code.
**Checked by**: the review agent, which refuses a pull request that changes a behaviour without a test for it.

## A bug fix starts with a failing test

**We want**: a test that fails because of the bug, then the fix.
**We don't want**: a fix with an explanation instead of a test.
**Checked by**: the review agent.

## Each check uses the tool that can see it

**We want**: keyboard, focus and accessibility checks in a real browser, a screenshot of every designed state, and a Node test only for logic that needs no browser, such as the host stylesheet and our own lint rules (ADR 0006).
**We don't want**: keyboard or focus behaviour tested in a simulated DOM, or a screenshot standing in for a behaviour test.
**Checked by**: the review agent.

## A title states behaviour

**We want**: a test title that is a sentence in glossary words, such as "moves focus to the next step when the current step is valid".
**We don't want**: a title that names a function or says "works correctly".
**Checked by**: the review agent.

## A test survives a rewrite

**We want**: a test that drives the component as a person or an assistive technology would, by role, label and key, and checks what they would perceive.
**We don't want**: a test that reads internal state, queries by class name, or replaces one of our own modules with a fake.
**Checked by**: the review agent.

## Fakes are only for what we do not own

**We want**: real components, real Base UI and a real browser, and a fake only for an outside service.
**We don't want**: a fake of Base UI or of our own code.
**Checked by**: the review agent.

## A test gives the same answer every run

**We want**: a new or changed test run several times in a row, and once inside the full check, before its pull request opens. A test that scans or screenshots anything that fades or moves waits until no animation is running. After new screenshot baselines are written, the comparison is run several times without `--update`, and only the baselines the change is about are committed.
**We don't want**: a test trusted after one passing run, a failure that passes on rerun put down to load and left, or a baseline for another component rewritten in passing. A test that fails once and passes on rerun is broken, and its fix is its own pull request.
**Checked by**: the review agent, which refuses a pull request whose description does not say how many runs its new tests passed, or that changes a baseline its description does not explain.

## Tests go where the rules are

**We want**: tests for the package's components and tokens, for the install test, and for our own tooling (lint rules, scripts).
**We don't want**: tests for the catalogue site's own slices, or a coverage percentage as a goal.
**Checked by**: the review agent.
