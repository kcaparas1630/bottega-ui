---
"bottega-ui": minor
---

Add Table: `<Table caption="Your orders">` with `TableHead`, `TableColumn`, `TableBody`, `TableRow`, `TableCell` and `TableFoot`, written like an HTML table. A column takes `role="title"` or `role="value"`, `numeric` and `oneLine`, and every cell under it follows. Below 40rem of its own width a table looks like a list, one item per row, and stays a table to screen readers, with each cell carrying its column's name; it never scrolls sideways. `empty` says why a table has no rows.
