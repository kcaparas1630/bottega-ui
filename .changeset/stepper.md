---
"@bottega/ui": minor
---

Add `Stepper`: one continuous line with a stop for each step, read by assistive technology as an ordered list with the current step marked. Stops are done, in progress, next or later. When its own container is too narrow for the labels, the stepper keeps the stops, hides the labels from sight but not from assistive technology, and shows the current step with its position. Moving to the next step sends the line travelling and the next stop arriving; going back returns quicker; with reduced motion the stepper changes at once. Status names and the position line can be given in another language through `statusNames` and `positionName`.

Stops are spaced by their labels. A label that does not fit on one line wraps onto a second; only a label longer than two lines is cut with an ellipsis, and its full text stays available to assistive technology and as a hover title.
