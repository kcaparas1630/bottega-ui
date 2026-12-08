import {
  darkened,
  fillWithHover,
  isDark,
  isDarkerThan,
  mix,
  mixUntilContrast,
  mostReadableOn,
} from "./colour";
import type { CheckedValues } from "./read-theme";
import type { FieldPath, Variable } from "./theme";

const house = {
  text: "#171715",
  mutedText: "#55554e",
  page: "#ecece6",
  panel: "#ffffff",
  primary: "#f2b90c",
  error: "#b01e14",
};

const contrastAGraphicNeeds = 3;

function colourAt(values: CheckedValues, path: FieldPath) {
  const colour = values.get(path);

  return typeof colour === "string" ? colour : undefined;
}

function isSet(...colours: (string | undefined)[]) {
  return colours.some((colour) => colour !== undefined);
}

function when(sent: boolean, colour: string) {
  return sent ? colour : undefined;
}

export function workedOutColours(values: CheckedValues) {
  const set = {
    text: colourAt(values, "text.colour"),
    mutedText: colourAt(values, "text.mutedColour"),
    page: colourAt(values, "background.page"),
    panel: colourAt(values, "background.panel"),
    edge: colourAt(values, "border.colour"),
    primary: colourAt(values, "colours.primary"),
    error: colourAt(values, "colours.error"),
  };
  const text = set.text ?? house.text;
  const page = set.page ?? house.page;
  const panel = set.panel ?? house.panel;
  const edge = set.edge ?? text;
  const primary = set.primary ?? house.primary;
  const error = set.error ?? house.error;

  return {
    set,
    text,
    mutedText: set.mutedText ?? house.mutedText,
    page,
    panel,
    edge,
    wordsOnEdge: mostReadableOn([edge], [text, panel]),
    primary: { fill: primary, ...fillWithHover(primary, page, [text, panel]) },
    error: { fill: error, ...fillWithHover(error, page, [text, panel]) },
  };
}

export function colourVariables(values: CheckedValues): Variable[] {
  const { set, text, page, wordsOnEdge, primary, error } =
    workedOutColours(values);
  const hoverTurns = set.page !== undefined && isDark(set.page);
  const wordsChange = isSet(set.text, set.panel) || hoverTurns;
  const pageOrTextSet = isSet(set.page, set.text);

  return [
    ["--color-sign-ink", set.text],
    ["--color-timetable-grey", set.mutedText],
    ["--color-stone-ground", set.page],
    ["--color-panel-white", set.panel],
    ["--color-ink-edge", set.edge ?? set.text],
    [
      "--color-on-ink-edge",
      when(isSet(set.edge, set.text, set.panel), wordsOnEdge),
    ],
    ["--color-line-yellow", set.primary],
    [
      "--color-yellow-deep",
      when(isSet(set.primary) || hoverTurns, primary.hover),
    ],
    [
      "--color-on-yellow",
      when(isSet(set.primary) || wordsChange, primary.label),
    ],
    ["--color-signal-red", set.error],
    [
      "--color-signal-red-deep",
      when(isSet(set.error) || hoverTurns, error.hover),
    ],
    ["--color-on-red", when(isSet(set.error) || wordsChange, error.label)],
    [
      "--color-dim",
      when(
        pageOrTextSet,
        isDarkerThan(text, page) ? text : darkened(page, 0.5),
      ),
    ],
    ["--color-disabled-fill", when(pageOrTextSet, mix(page, text, 0.09))],
    ["--color-disabled-border", when(pageOrTextSet, mix(page, text, 0.46))],
    [
      "--color-ahead-grey",
      when(
        pageOrTextSet,
        mixUntilContrast(page, text, 0.48, contrastAGraphicNeeds),
      ),
    ],
  ];
}
