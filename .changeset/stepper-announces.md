---
"@bottega/ui": minor
---

The stepper announces step changes to assistive technology through a polite status region, such as "Payment, step 3 of 4". It says nothing when it first appears. `announcementName` sets the wording in another language or word order. The stepper must stay mounted across steps to announce them: a stepper rendered fresh on every step cannot tell that the step changed. `StepperClassNames` gains an `announcement` slot; the region is kept out of sight by the behaviour itself.
