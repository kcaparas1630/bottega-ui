---
"bottega-ui": minor
---

Add the Theme to `bottega-ui/tokens`: a small set of values that restyles every component at once.

```ts
import { themeSchema, themeVariables, type Theme } from "bottega-ui/tokens";

const result = themeVariables(
  {
    text: { colour: "#f2f2ee", mutedColour: "#b4b4ac" },
    background: { page: "#101214", panel: "#1b1e21" },
    border: { radius: 8 },
    colours: { primary: "#1d4ed8" },
    motion: "reduced",
  },
  { fontFamilies: { serif: "Georgia, serif" } },
);

if (result.accepted) {
  for (const [token, value] of Object.entries(result.variables)) {
    document.documentElement.style.setProperty(token, value);
  }
}
```

A Theme has ten optional fields: `text.colour`, `text.mutedColour`, `text.fontFamily`, `background.page`, `background.panel`, `border.colour`, `border.radius`, `colours.primary`, `colours.error` and `motion` (`default`, `reduced` or `off`). A colour is written as `#rrggbb`, a radius is a whole number from 0 to 12, and a font family is a name from the list the host passes in `fontFamilies`.

`themeVariables` takes any value, so it can be handed an AI's answer or a value read from a URL. Anything that is not a Theme is refused, with `result.refusals` naming each field and the reason (the first twenty). Only an object's own values are read, once each. The CSS value of a font family comes from `fontFamilies`, which is trusted as the host's own code. For an accepted Theme it gives the CSS variables to set on `<html>`, and works out the tokens the Theme does not name: hover shades, the words on the primary and error fills (the more readable of the text and panel colours), the dim behind a dialog, the disabled greys, panel and tag corners, and the values for each motion. A field left out sets nothing. It does not check contrast between the colours a Theme sets; that is for the host.

With `motion: "off"` a loading Button's mark spans the Button and fades in place, as it does for a reader who has asked for reduced motion. The Carousel's smooth scroll follows the reader's own reduced-motion setting, not the Theme.

`themeSchema` gives the same Theme as a JSON Schema with a description on every field, to use as an AI's structured output format.
