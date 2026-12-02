---
"@bottega/ui": minor
---

Add `onGoBack` to Stepper. When it is given, each done stop becomes a button named for where it goes ("Go back to Cart", translatable with `goBackName`), reached with Tab and pressed with Enter or Space, that calls `onGoBack` with that step's index. Current and ahead stops stay plain, and a completed stepper offers no way back. After going back, keyboard focus moves to the stepper's list rather than being dropped. Without `onGoBack` the stepper stays display only. `StepperClassNames` gains a `stopButton` slot.
