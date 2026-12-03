---
"@bottega/ui": minor
---

Add Select, a single choice that sits in a Field and shares its label, help, error and disabled states. Its trigger is a text input with an ink down arrow, showing a `placeholder` until something is chosen and wrapping a long choice rather than cutting it. The list of `options` opens below it on Panel White with a 2px ink edge and no shadow; the highlighted option takes Stone Ground and the chosen one carries the ink check. Arrow keys, Home and End move through the options, typing a name's first letters moves to it, Enter chooses and returns focus to the trigger, and Escape closes without choosing. A disabled option can be reached but not chosen. With a `name` it sends the chosen value with its form. Each option is at least 48px tall, and a long option wraps. A host can hold the choice with `value` and clear it with `null`; with nothing chosen the form gets an empty value. The behaviour layer gains `SelectBehaviour` and the `SelectOption` type.
