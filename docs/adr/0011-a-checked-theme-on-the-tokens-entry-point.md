# A host's Theme is checked and turned into tokens by the package, behind `bottega-ui/tokens`

A host app could already restyle the components by overriding tokens in CSS. A host that takes its values from outside its own code cannot use that alone: the portfolio's Re-ink feature asks an AI for colours, a font family and a motion and keeps the answer in the URL, so the values are untrusted, and something has to turn "the main colour is blue" into the package's token names. The catalogue site already did this by hand, with its own copy of the token names, the motion values and the hover sum, and a renamed token would have broken it with no error.

So `bottega-ui/tokens` exports a **Theme** of ten fields and two functions. `themeSchema` gives the Theme as a JSON Schema, for an AI's structured output. `themeVariables` takes any value, refuses whatever is not a Theme with a reason for each field, and gives back the CSS variables for the host to set on `<html>`. Checking is inside `themeVariables` and cannot be skipped, because a TypeScript type is not a check at run time. Each value has one allowed kind (`#rrggbb`, a whole number from 0 to 12, a name from the host's own list of font families, one of two motions), so nothing free-form reaches a CSS value. Each value is read once, from the object's own properties, and the variables are made from what was read, so a value cannot change after it is checked. A font family's CSS value comes from the host's list, which the package trusts as the host's own code.

The package works out the tokens a Theme does not name: hover shades, the words on a solid fill, the dim, the disabled and ahead greys, the other corners and each motion's values. These sums are in `themeVariables` and nowhere else. In the stylesheet a token has its own value or points at another token, so a host can still override any single one in CSS.

## Considered Options

- **The contract only, with the host turning it into tokens.** Rejected: the host would hold the package's token names and sums, which is the copy the catalogue site has today.
- **A Theme that names every token, as shadcn/ui does.** Rejected: about twenty colours an AI would have to get right in pairs. Every system we read with an input this small works the rest out (Ant Design, MUI, Mantine, Material); every system that names each value has thirty or more.
- **Separate functions to check a Theme and to turn it into variables.** Rejected: a host could pass unchecked input to the second.
- **Reporting contrast, or refusing a Theme that fails it.** Rejected for now: the first host fixes or rejects by its own rules. The package only chooses, for the words on a primary, error or ink edge fill, the more readable of the text and panel colours.
- **A provider that hands the Theme to components.** Rejected: overlays are drawn on `document.body`, and components would stop working as Server Components. Variables on `<html>` reach everything.
- **Tokens worked out in CSS, with `color-mix()`.** Rejected: CSS cannot choose the more readable of two colours, and a sum in the stylesheet would change other tokens when a host overrides one.
- **A separate entry point.** Rejected: the code has no dependency and no React, and a host that never calls it does not bundle it.

## Consequences

- ADR 0007 said the catalogue site documents `bottega-ui/tokens` only in the eject instructions. The Theme is the exception: it is for every host.
- The Theme's field names and what each allows are public in the semver sense. Adding a field is a minor change; removing one, or narrowing what one allows, is a major one.
- A change to a worked-out colour changes how every host's Theme looks, so it carries a changelog note.
- The house colours the sums fall back on are written a second time, in `colour-variables.ts`. A test fails when any of the five differs from the stylesheet, or when `themeVariables` names a token the stylesheet does not declare.
- A Theme does not reach the code colours, Line Green, the type sizes or the spacing. Under a dark Theme the Code block keeps colours chosen for a white panel until a dark theme is designed.
