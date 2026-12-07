---
"bottega-ui": minor
---

Four colour tokens are new, so a host app can change one job of a colour without the others:

- `--color-ink-edge`: every control border and rule, the focus ring, the solid fill of a pressed or checked control, the highlighted Menu row, the question mark of an open Tooltip and the Sheet's grip.
- `--color-on-yellow`: the words and marks on a Line Yellow fill, and selected text in a field.
- `--color-on-red`: the words and marks on a Signal Red fill.
- `--color-dim`: the layer behind a Dialog and a Sheet.

Nothing is renamed and nothing looks different. Each new token points at the colour it used before (`--color-sign-ink`, or `--color-panel-white` for `--color-on-red`), so a host that overrides Sign Ink on the root still gets matching borders and the same dim. A host that overrides Sign Ink or Panel White on an element inside the page, not on the root, now also sets the new tokens there, because a token that points at another is worked out on the root.
