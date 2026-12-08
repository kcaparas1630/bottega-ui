---
"bottega-ui": minor
---

One colour token is new: `--color-on-ink-edge`, the words and marks on an Ink Edge fill. A pressed Button, Carousel arrow and Pager link, a checked Checkbox's mark, the highlighted Menu row and the question mark of an open Tooltip take it.

Nothing is renamed and nothing looks different: the token points at `--color-panel-white`, which those controls used before. A host that overrides Panel White on an element inside the page, not on the root, now also sets this token there.

A Theme works the token out. When it sets a border, text or panel colour, `themeVariables` sends whichever of the text and panel colours reads better on the Ink Edge, so a pale or mid-tone `border.colour` gets dark words where it used to keep white ones. It picks the better of the two and does not check the result: for a few mid-greys, around `#777777`, neither colour reaches 4.5:1.
