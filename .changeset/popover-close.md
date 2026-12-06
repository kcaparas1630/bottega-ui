---
"bottega-ui": minor
---

Popover has no close button, as most popovers do not; a press outside, its button again or Escape close it. Add `PopoverClose` to turn your own Cancel button into one that closes the popover: `<PopoverClose render={<Button>Cancel</Button>} />`. Tooltip keeps its close button.
