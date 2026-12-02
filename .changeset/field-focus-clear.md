---
"@bottega/ui": patch
---

After a failed submit, the field that takes focus is scrolled to the middle of the screen, so actions pinned to the bottom of the host's page can no longer hide it. A host with pinned actions can also set `--field-clearance` to their height, which keeps a text input reached with Tab clear of them too. A field at the very end of a page cannot be centred; give the page bottom padding at least as tall as the pinned actions.
