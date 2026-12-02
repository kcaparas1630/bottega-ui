---
"@bottega/ui": minor
---

When a form submit finds a field's earlier error corrected, the field's message row shows the done mark before the help text, settling in with the arrive timing (still under reduced motion), until the field is invalid again. Clearing an error without a submit, as on a keystroke or a form reset, does not show it, because only a submit confirms the value. A field rendered fresh (for example with a new `key`) starts without it.
