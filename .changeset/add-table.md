---
"bottega-ui": minor
---

Add Table: `<Table caption="Your orders">` with `TableHeaderRow`, `TableHeader`, `TableBody`, `TableRow`, `TableCell` and `TableFoot`, written like an HTML table. A `TableHeader` takes `kind="title"` or `kind="value"` and `numeric`, and every cell in its column follows; a `TableCell` takes a `className` for anything else, such as keeping dates on one line. Below 40rem of its own width a table looks like a list, one item per row, and stays a table to screen readers, with each cell carrying its column's name; it never scrolls sideways. `empty` says why a table has no rows.
