---
"@bottega/ui": minor
---

Add List and ListRow, for display. A List is a named list of rows separated by 2px Disabled Fill rules, never boxed into cards; with no rows it shows its `empty` message instead. Each ListRow has a `title` at weight 700, an optional `detail` beneath it, and an optional trailing `value` and `action` (such as a quiet button); long text wraps. A `selected` row takes the Stone Ground fill and the ink check, hung in a gutter so every title stays aligned, and says "Selected" to assistive technology (`selectedName` translates it). On a Stone Ground page the fill matches the page, so the check alone marks the row. `empty` is required.
