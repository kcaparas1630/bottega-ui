---
"@bottega/ui": minor
---

Add `onSelectStep` to Stepper. When it is given, each done stop becomes a button, named with its label and status and reached with Tab, that calls it with that step's index; current and ahead stops stay plain. Without it the stepper stays display only. `StepperClassNames` gains a `stopButton` slot.
