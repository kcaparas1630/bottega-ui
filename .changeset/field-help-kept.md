---
"@bottega/ui": minor
---

A field with help text keeps the help visible and described while it is invalid, with the error in its own row below. Both rows are reserved when the field has help, so nothing shifts when an error appears; such a field is one message row taller than before. A field without help keeps its single row. The error row has its own override, `errorClassName`, and `messageClassName` is renamed `helpClassName`, since it now styles only the help row; a host that passed `messageClassName` must rename it.
