---
"@bottega/ui": minor
---

Add `reached` to Stepper: the furthest stop a person has arrived at. After returning to an earlier step, every stop before the reached one stays done, even those ahead of the current stop, and with `onReturn` each can be returned to. The first stop not done is called next. The line stays travelled only up to the current stop.
