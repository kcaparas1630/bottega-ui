---
"bottega-ui": minor
---

Add Table: `<Table caption="Your orders" columns={columns}>` with `TableBody`, `TableRow` and `TableFooter`. Each column is `{ id, label, numeric?, className? }` and draws its own header; each `TableRow` takes `cells`, an object keyed by column id, such as a row fetched from a database. A row that leaves a column out gets an empty cell, so nothing shifts. The first column names each row; the last numeric column is its value. Below 40rem of its own width a table looks like a list, one item per row, and stays a table to screen readers, with each cell carrying its column's name; it never scrolls sideways. `empty` says why a table has no rows.
