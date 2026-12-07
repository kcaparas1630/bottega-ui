---
"bottega-ui": minor
---

Four colour tokens are new, so a host app can change one job of a colour without the others:

- `--color-ink-edge`: every control border and rule, the focus ring, and the solid fill of a pressed, checked or highlighted control.
- `--color-on-yellow`: the words and marks on a Line Yellow fill.
- `--color-on-red`: the words and marks on a Signal Red fill.
- `--color-dim`: the layer behind a Dialog and a Sheet.

Nothing is renamed and nothing looks different. Each new token points at the colour it used before (`--color-sign-ink` or `--color-panel-white`), so a host that overrides Sign Ink on the root still gets matching borders and the same dim. A host that overrides Sign Ink on an element inside the page, not on the root, now also sets `--color-ink-edge`, `--color-on-yellow` and `--color-dim` there, because a token that points at another is worked out on the root.
