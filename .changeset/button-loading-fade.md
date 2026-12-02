---
"@bottega/ui": patch
---

With reduced motion, a loading button's mark no longer stands still across the bottom of the button, where it read as an underlined label. It spans the button and fades in and out over `--motion-loading-fade` (1600ms), animating only its opacity.
