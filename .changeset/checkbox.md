---
"@bottega/ui": minor
---

Add Checkbox and CheckboxGroup. A Checkbox renders its box with a label beside it that also checks it, and optional help and error beneath; it can be checked, unchecked or `mixed`, and sends its `name` and `value` with its form. Checked, the box fills with ink and its white check settles in; mixed shows a white dash; a checkbox that loads checked, or checks with reduced motion, shows the mark at once. A CheckboxGroup gives its checkboxes a legend, shared help and error below the choices, like a field, and reports the chosen values; a Checkbox marked `selectsAll` is mixed while some are checked and checks or unchecks every option in `allValues`. A group that is disabled or has an error passes that to every checkbox in it. `selectsAll` only works inside a CheckboxGroup that is given `allValues`. Pressed, a box drops by a pixel. The behaviour layer gains `CheckboxBehaviour` and `CheckboxGroupBehaviour`. GLOSSARY.md gains Mixed.
