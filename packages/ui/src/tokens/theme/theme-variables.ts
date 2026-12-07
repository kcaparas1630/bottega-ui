import { colourVariables, type Variable } from "./colour-variables";
import { findRefusals, isAccepted, type ThemeRefusal } from "./find-refusals";
import { motionVariables } from "./motion-variables";
import type { FontFamilies, ThemeOptions } from "./theme";

export type ThemeVariables =
  | { accepted: true; variables: Record<`--${string}`, string> }
  | { accepted: false; refusals: ThemeRefusal[] };

const panelCornerShare = 1.5;
const tagCornerShare = 0.75;

function cornerVariables(radius: number | undefined): Variable[] {
  if (radius === undefined) {
    return [];
  }

  return [
    ["--radius-control", `${String(radius)}px`],
    ["--radius-panel", `${String(Math.round(radius * panelCornerShare))}px`],
    ["--radius-tag", `${String(Math.round(radius * tagCornerShare))}px`],
  ];
}

function fontVariables(
  fontFamily: string | undefined,
  fontFamilies: FontFamilies,
): Variable[] {
  const stack = fontFamily === undefined ? undefined : fontFamilies[fontFamily];

  return stack === undefined ? [] : [["--font-house", stack]];
}

export function themeVariables(
  input: unknown,
  options: ThemeOptions = {},
): ThemeVariables {
  const fontFamilies = options.fontFamilies ?? {};
  const refusals = findRefusals(input, fontFamilies);

  if (!isAccepted(input, refusals)) {
    return { accepted: false, refusals };
  }

  return {
    accepted: true,
    variables: Object.fromEntries([
      ...colourVariables(input),
      ...fontVariables(input.text?.fontFamily, fontFamilies),
      ...cornerVariables(input.border?.radius),
      ...motionVariables(input.motion),
    ]),
  };
}
