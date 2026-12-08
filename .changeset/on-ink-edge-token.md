---
"bottega-ui": minor
---

One colour token is new: `--color-on-ink-edge`, the words and marks on an Ink Edge fill. A pressed Button, Carousel arrow and Pager link, a checked Checkbox's tick, the highlighted Menu row and the question mark of an open Tooltip take it.

Nothing is renamed and nothing looks different: the token points at `--color-panel-white`, which those controls used before. A host that overrides Panel White on an element inside the page, not on the root, now also sets this token there.

A Theme works the token out. When it sets a border, text or panel colour, `themeVariables` sends whichever of the text and panel colours reads better on the Ink Edge, so a mid-tone or pale `border.colour` no longer leaves unreadable words on a pressed or checked control.
