---
"@bottega/ui": minor
---

A loading button keeps its resting fill and shows a loading mark at its bottom, a short segment travelling along a faint groove in the colour of its label, in place of the spinner, so hover and loading no longer share a colour. Under reduced motion the segment is still and spans the button. The `--animate-loading` token and `loading-turn` keyframes are replaced by `--animate-loading-travel`, `--motion-loading-travel` and `loading-travel`; nothing has been released yet, so no host depends on the old names.
