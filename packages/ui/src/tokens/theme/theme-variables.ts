import { colourVariables } from "./colour-variables";
import { motionVariables } from "./motion-variables";
import { type CheckedValues, readTheme } from "./read-theme";
import {
  type FontFamilies,
  motions,
  type ThemeOptions,
  type ThemeRefusal,
  type Variable,
} from "./theme";

export type ThemeVariables =
  | { accepted: true; variables: Record<`--${string}`, string> }
  | { accepted: false; refusals: ThemeRefusal[] };

const panelCornerShare = 1.5;
const tagCornerShare = 0.75;

function cornerVariables(values: CheckedValues): Variable[] {
  const radius = values.get("border.radius");

  if (typeof radius !== "number") {
    return [];
  }

  return [
    ["--radius-control", `${String(radius)}px`],
    ["--radius-panel", `${String(Math.round(radius * panelCornerShare))}px`],
    ["--radius-tag", `${String(Math.round(radius * tagCornerShare))}px`],
  ];
}

function fontVariables(
  values: CheckedValues,
  fontFamilies: FontFamilies,
): Variable[] {
  const fontFamily = values.get("text.fontFamily");

  return typeof fontFamily === "string" &&
    Object.hasOwn(fontFamilies, fontFamily)
    ? [["--font-house", fontFamilies[fontFamily]]]
    : [];
}

function motionOf(values: CheckedValues) {
  return motions.find((motion) => motion === values.get("motion")) ?? "default";
}

export function themeVariables(
  input: unknown,
  options: ThemeOptions = {},
): ThemeVariables {
  const fontFamilies = options.fontFamilies ?? {};
  const { values, refusals } = readTheme(input, fontFamilies);

  if (refusals.length > 0) {
    return { accepted: false, refusals };
  }

  const variables = [
    ...colourVariables(values),
    ...fontVariables(values, fontFamilies),
    ...cornerVariables(values),
    ...motionVariables(motionOf(values)),
  ];

  return {
    accepted: true,
    variables: Object.fromEntries(
      variables.flatMap(([name, value]) =>
        value === undefined ? [] : [[name, value]],
      ),
    ),
  };
}
