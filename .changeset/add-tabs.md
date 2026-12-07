---
"bottega-ui": minor
---

Add Tabs: `<Tabs label="About the linen apron" tabs={[{ value: "details", label: "Details", panel: … }, …]} />` gives a named tab list whose arrow keys, Home and End move between tabs and select them, each panel named by its tab. A tab can be `disabled`; `value`, `defaultValue` and `onValueChange` let a host hold the selection. A row wider than its space scrolls sideways and fades at the edge it continues past.
