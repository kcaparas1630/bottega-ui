---
"@bottega/ui": patch
---

A `Field` no longer keeps an empty row for an error it does not have until its form is first submitted, so a form is only as tall as its content before anyone has made a mistake. After the first submit every field keeps that row, so an error appearing or clearing does not move the fields below it. A field outside a form never keeps the row.
