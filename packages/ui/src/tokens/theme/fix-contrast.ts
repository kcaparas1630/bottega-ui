import { workedOutColours } from "./colour-variables";
import {
  black,
  contrastBetween,
  contrastTextNeeds,
  mixesToward,
  white,
} from "./colour";
import type { CheckedValues } from "./read-theme";
import type { FieldPath, ThemeFix, ThemeRefusal } from "./theme";

type NamedColour = { name: string; colour: string };

type Pair = { moves: FieldPath; words: NamedColour; behind: NamedColour };

const largestShareOfAFix = 0.2;
const smallestShareOfAFix = 0.02;

const fieldsAFixMoves = [
  "text.colour",
  "text.mutedColour",
  "border.colour",
  "colours.primary",
  "colours.error",
] as const satisfies readonly FieldPath[];

type FieldAFixMoves = (typeof fieldsAFixMoves)[number];

function named(name: string, colour: string): NamedColour {
  return { name, colour };
}

function pairsOf(values: CheckedValues): Pair[] {
  const colours = workedOutColours(values);
  const nameOfWords = (words: string) =>
    words === colours.text ? "text.colour" : "background.panel";
  const onBackgrounds = (moves: FieldPath, words: string): Pair[] =>
    [
      named("background.page", colours.page),
      named("background.panel", colours.panel),
    ].map((behind) => ({ moves, words: named(moves, words), behind }));
  const onFill = (
    moves: FieldPath,
    { fill, hover, label }: { fill: string; hover: string; label: string },
  ): Pair[] =>
    [named(moves, fill), named(`the hover shade of ${moves}`, hover)].map(
      (behind) => ({ moves, words: named(nameOfWords(label), label), behind }),
    );
  const onEdge: Pair[] =
    colours.set.edge === undefined
      ? []
      : [
          {
            moves: "border.colour",
            words: named(nameOfWords(colours.wordsOnEdge), colours.wordsOnEdge),
            behind: named("border.colour", colours.edge),
          },
        ];

  return [
    ...onBackgrounds("text.colour", colours.text),
    ...onBackgrounds("text.mutedColour", colours.mutedText),
    ...onEdge,
    ...onFill("colours.primary", colours.primary),
    ...onBackgrounds("colours.error", colours.error.fill),
    ...onFill("colours.error", colours.error),
  ];
}

function contrastOf({ words, behind }: Pair) {
  return contrastBetween(words.colour, behind.colour);
}

function failingPairs(values: CheckedValues, field: FieldAFixMoves) {
  return pairsOf(values).filter(
    (pair) => pair.moves === field && contrastOf(pair) < contrastTextNeeds,
  );
}

function colourOf(values: CheckedValues, field: FieldAFixMoves) {
  const colours = workedOutColours(values);

  return {
    "text.colour": colours.text,
    "text.mutedColour": colours.mutedText,
    "border.colour": colours.edge,
    "colours.primary": colours.primary.fill,
    "colours.error": colours.error.fill,
  }[field];
}

function withColour(values: CheckedValues, field: string, colour: string) {
  return new Map(values).set(field, colour);
}

function nearestFix(values: CheckedValues, field: FieldAFixMoves) {
  const from = colourOf(values, field);
  const darker = mixesToward(
    from,
    black,
    smallestShareOfAFix,
    largestShareOfAFix,
  );
  const lighter = mixesToward(
    from,
    white,
    smallestShareOfAFix,
    largestShareOfAFix,
  );
  const candidates = darker.flatMap((mixed, index) => [
    mixed,
    lighter[index] ?? mixed,
  ]);
  const to = candidates.find(
    (colour) =>
      failingPairs(withColour(values, field, colour), field).length === 0,
  );

  return to === undefined ? undefined : { field, from, to };
}

function writtenContrastOf(pair: Pair) {
  return (Math.floor(contrastOf(pair) * 100) / 100).toFixed(2);
}

function refusalOf(pair: Pair): ThemeRefusal {
  return {
    field: pair.moves,
    reason: `${pair.words.name} ${pair.words.colour} reads at ${writtenContrastOf(pair)}:1 on ${pair.behind.name} ${pair.behind.colour}, and words need ${String(contrastTextNeeds)}:1`,
  };
}

export function fixContrast(values: CheckedValues) {
  let fixed: CheckedValues = values;
  const fixes: ThemeFix[] = [];
  const refusals: ThemeRefusal[] = [];

  for (const field of fieldsAFixMoves) {
    const failing = failingPairs(fixed, field);

    if (failing.length > 0) {
      const fix = nearestFix(fixed, field);

      if (fix === undefined) {
        refusals.push(...failing.map(refusalOf));
      } else {
        fixed = withColour(fixed, field, fix.to);
        fixes.push(fix);
      }
    }
  }

  return { values: fixed, fixes, refusals };
}
