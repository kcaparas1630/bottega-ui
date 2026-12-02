---
"@bottega/ui": minor
---

A done stop's button is now named first with what it shows, then what pressing it does: "Cart, Done, return to this step", so people using speech input can say the words they see. `onGoBack` and `goBackName` are renamed `onReturn` and `returnName(label, status)`, since a done stop may come to sit ahead of the current one.
