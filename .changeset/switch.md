---
"@bottega/ui": minor
---

Add Switch, for a setting that takes effect at once. It is the short line with two stops DESIGN.md describes: a 44px by 24px line with a 2px ink edge, Ahead Grey when off and ink when on, with its label to the left at weight 700 that also switches it and optional help beneath. Space or Enter switches it and calls `onCheckedChange` straight away; with a `name` it sends "on" with its form. Switching on, the thumb travels to the other stop with the travel timing and arrives with the overshoot; switching off, it returns quicker and settles without it. Hover lightens the thumb to Stone Ground and pressing darkens it; a switch that starts on, or switches under reduced motion, moves without motion. The behaviour layer gains `SwitchBehaviour`. GLOSSARY.md gains Thumb and widens Line to cover a switch.
