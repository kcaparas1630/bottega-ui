---
"bottega-ui": minor
---

`themeVariables` now checks that a Theme's words read, as `themeSchema` has always asked: at 4.5:1 or better on whatever they sit on. The pairs checked are the text, muted and error colours on the page and on the panel, the words on the primary and error colours and on their hover shades, and the words on a border colour the Theme sets. A field left out is checked at its house value.

A colour a little short is fixed: it is moved toward black or white in steps of 2%, at most a fifth of the way, and the result reports the fix. The page and panel colours are never moved. A Theme that needs more is refused, with one refusal per failing pair naming the pair and the contrast it reaches.

```ts
themeVariables({ text: { mutedColour: "#777777" } });
// {
//   accepted: true,
//   outcome: "fixed",
//   variables: { "--color-timetable-grey": "#696969" },
//   fixes: [{ field: "text.mutedColour", from: "#777777", to: "#696969" }],
// }

themeVariables({ text: { mutedColour: "#aaaaaa" } });
// {
//   accepted: false,
//   outcome: "refused",
//   refusals: [
//     { field: "text.mutedColour", reason: "text.mutedColour #aaaaaa reads at 1.95:1 on background.page #ecece6, and words need 4.5:1" },
//     { field: "text.mutedColour", reason: "text.mutedColour #aaaaaa reads at 2.32:1 on background.panel #ffffff, and words need 4.5:1" },
//   ],
// }
```

The result gains `outcome`: `"passed"`, `"fixed"` or `"refused"`. An accepted result also carries `fixes`, empty when nothing was fixed, and the new `ThemeFix` type (`{ field, from, to }`) is exported from `bottega-ui/tokens`. `accepted`, `variables` and `refusals` are unchanged.

This changes what some Themes give back. A Theme accepted by 0.3.0 may now come back with a colour changed, or be refused: for example a dark page with no text or muted colour set, since the house ink and grey do not read on it. Set the text, muted and error colours with any dark page.
