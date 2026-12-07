---
"bottega-ui": minor
---

Add Combobox: a field you type into to find one choice in a long list. Typing keeps the rows whose name holds the typed letters anywhere, ignoring capitals and accents, and marks those letters. Only a row can be chosen; text typed and not chosen is dropped when focus leaves or on Escape. A ✕ clears the choice, and a screen reader is told how many rows match. It joins a `Field` like `Select`, taking `options`, `placeholder`, `value`, `defaultValue`, `onValueChange`, `name` and `required`. Its words can be translated: `noMatches` (`{query}` is the typed text), `matchCount` (`{count}`), `clearName` and `showAllName`.
