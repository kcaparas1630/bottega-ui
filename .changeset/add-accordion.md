---
"bottega-ui": minor
---

Add Accordion: `<Accordion>` holding `<AccordionItem value="arrival" title="When will my order arrive?">…</AccordionItem>` gives a stack of titles that each open a panel under themselves. Each title is a heading holding a button that says whether its panel is open, and the open panel is a region named by its title. One panel is open at a time; `multiple` lets several stay open. An item can be `disabled`. `headingLevel` sets the heading each title is, from 2 to 6, 3 by default; `value`, `defaultValue` and `onValueChange` let a host hold which items are open, as a list of their values. A closed panel stays in the page, hidden until found, so its words are in the server's HTML and find-in-page opens the item that holds a match. `classNames` on an item reaches its `item`, `titleHeading`, `title`, `titleText`, `arrow`, `panel` and `content`.
