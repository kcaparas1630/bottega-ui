---
"@bottega/ui": minor
---

Add RadioGroup and Radio. A RadioGroup labels its options with a legend, holds one chosen value (`value`, `defaultValue`, `onValueChange`, and `name` for forms), and takes shared help and error below its options, like a field; with an error the group is invalid. Tab enters the group once, on the chosen option, and leaves it; arrow keys in either direction move, choose and wrap round, skipping a disabled option. Each Radio has a label that also chooses it and optional help of its own. A chosen radio takes the double ring, an ink dot inside its ink ring with a white gap, which settles in with the arrive timing and shows at once under reduced motion. A disabled group disables every option, and a disabled option leaves the Tab order. The behaviour layer gains `RadioGroupBehaviour` and `RadioBehaviour`.
