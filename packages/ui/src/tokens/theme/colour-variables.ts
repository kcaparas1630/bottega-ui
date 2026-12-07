import {
  darkerOf,
  mix,
  mixUntilContrast,
  mostReadableOn,
  shadeAwayFrom,
} from "./colour";
import type { Theme } from "./theme";

export type Variable = [name: `--${string}`, value: string];

const house = {
  text: "#171715",
  page: "#ecece6",
  panel: "#ffffff",
  primary: "#f2b90c",
  error: "#b01e14",
};

const contrastAGraphicNeeds = 3;

function inLowerCase(colour: string | undefined) {
  return colour?.toLowerCase();
}

function isSet(...colours: (string | undefined)[]) {
  return colours.some((colour) => colour !== undefined);
}

export function colourVariables(theme: Theme): Variable[] {
  const set = {
    text: inLowerCase(theme.text?.colour),
    mutedText: inLowerCase(theme.text?.mutedColour),
    page: inLowerCase(theme.background?.page),
    panel: inLowerCase(theme.background?.panel),
    edge: inLowerCase(theme.border?.colour),
    primary: inLowerCase(theme.colours?.primary),
    error: inLowerCase(theme.colours?.error),
  };
  const text = set.text ?? house.text;
  const page = set.page ?? house.page;
  const panel = set.panel ?? house.panel;
  const primary = set.primary ?? house.primary;
  const error = set.error ?? house.error;
  const primaryHover = shadeAwayFrom(page, primary);
  const errorHover = shadeAwayFrom(page, error);
  const fromPageAndText = isSet(set.page, set.text);
  const variables: [...Variable, sent: boolean][] = [
    ["--color-sign-ink", text, isSet(set.text)],
    ["--color-timetable-grey", set.mutedText ?? "", isSet(set.mutedText)],
    ["--color-stone-ground", page, isSet(set.page)],
    ["--color-panel-white", panel, isSet(set.panel)],
    ["--color-ink-edge", set.edge ?? text, isSet(set.edge, set.text)],
    ["--color-line-yellow", primary, isSet(set.primary)],
    ["--color-yellow-deep", primaryHover, isSet(set.primary, set.page)],
    [
      "--color-on-yellow",
      mostReadableOn([primary, primaryHover], text, panel),
      isSet(set.primary, set.page, set.text, set.panel),
    ],
    ["--color-signal-red", error, isSet(set.error)],
    ["--color-signal-red-deep", errorHover, isSet(set.error, set.page)],
    [
      "--color-on-red",
      mostReadableOn([error, errorHover], text, panel),
      isSet(set.error, set.page, set.text, set.panel),
    ],
    ["--color-dim", darkerOf(text, page), fromPageAndText],
    ["--color-disabled-fill", mix(page, text, 0.09), fromPageAndText],
    ["--color-disabled-border", mix(page, text, 0.46), fromPageAndText],
    [
      "--color-ahead-grey",
      mixUntilContrast(page, text, 0.48, contrastAGraphicNeeds),
      fromPageAndText,
    ],
  ];

  return variables.flatMap(([name, value, sent]) =>
    sent ? [[name, value]] : [],
  );
}
