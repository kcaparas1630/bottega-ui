# A Theme's words are checked for contrast, and a colour a little short is fixed, not left to the host

ADR 0011 left contrast to the host: `themeVariables` chose the more readable words for a solid fill and checked nothing else, although `themeSchema` told an AI that text must read at 4.5:1 on both background colours. The portfolio's Restyle takes its colours from an AI, which often lands near the line, and every host that takes values from outside its own code would have to write the same check, with the package's own hover shades and choice of words, which only the package knows.

So `themeVariables` checks every pair a Theme produces: the text, muted and error colours on the page and the panel, and the words on the primary and error colours and their hover shades, and on a border colour the Theme sets. Fields left out are checked at their house values, since that is what the host will see. When a pair falls short, the colour that moves is the one in front: the words for text on a background, the fill for words on a fill. It is moved toward black or white in steps of 2%, at most a fifth of the way, and the first step that makes all of that colour's pairs read is kept. The page and panel never move, because every other colour is read against them. The result says `outcome: "passed"`, `"fixed"` with each fix (field, colour before, colour after), or `"refused"` with each failing pair and the contrast it reaches, written down to two places so a refused pair never reads as 4.50:1.

## Considered Options

- **Report contrast and leave the decision to the host.** Rejected: the guarantee would still live in each host, which is what Restyle asked to stop.
- **Refuse every Theme that fails, with no fix.** Rejected: an AI's colour a shade too light would cost a whole retry for a change nobody would notice.
- **Fix by any amount, as far as black or white.** Rejected: a Theme asking for mid-grey text would come back nearly black, a different Theme from the one asked for. A fifth of the way keeps the hue and roughly the lightness that was chosen.
- **Move the page or panel instead.** Rejected: they are what everything else is read against, so moving one would change every other pair.
- **Check the 3:1 the schema asks of a border colour.** Not done yet: the issue asked for words. It is a separate change, and it would refuse some border colours accepted today.

## Consequences

- Some Themes accepted by 0.3.0 are refused or come back changed, so this is a minor release with a changelog note that says so.
- `ThemeVariables` gains `outcome` and, on an accepted Theme, `fixes`. `accepted`, `variables` and `refusals` keep their meaning.
- The house muted colour is written a second time in `colour-variables.ts`, beside the other five, and the same test checks it against the stylesheet.
