---
"@bottega/ui": minor
---

Add Textarea, a multi-line text input that sits in a Field and shares its label, help text, error and disabled states. It starts at `rows` lines (3 by default), grows with its text up to `maxRows` (8 by default), then scrolls; it has no drag handle. An optional `characterLimit` shows a count such as "120 of 500" under it, part of its description, which turns red and bold past the limit. Within the last tenth of the limit, or past it, a polite announcement says how many characters are left or too many once typing pauses. `countName` and `remainingName` translate both. Nothing is announced until the person types, and resetting the form brings back the starting height and count. Textarea joins TextInput in the field family and shares its edge, focus, invalid and disabled styles. The behaviour layer gains `TextareaBehaviour`.
