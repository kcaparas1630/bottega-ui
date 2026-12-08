import { colourVariables } from "./colour-variables";
import { fixContrast } from "./fix-contrast";
import { motionVariables } from "./motion-variables";
import { type CheckedValues, readTheme } from "./read-theme";
import {
  type FontFamilies,
  motions,
  type ThemeFix,
  type ThemeOptions,
  type ThemeRefusal,
  type Variable,
} from "./theme";

export type ThemeVariables =
  | {
      accepted: true;
      outcome: "passed" | "fixed";
      variables: Record<`--${string}`, string>;
      fixes: ThemeFix[];
    }
  | { accepted: false; outcome: "refused"; refusals: ThemeRefusal[] };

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
  const read = readTheme(input, fontFamilies);

  if (read.refusals.length > 0) {
    return { accepted: false, outcome: "refused", refusals: read.refusals };
  }

  const { values, fixes, refusals } = fixContrast(read.values);

  if (refusals.length > 0) {
    return { accepted: false, outcome: "refused", refusals };
  }

  const variables = [
    ...colourVariables(values),
    ...fontVariables(values, fontFamilies),
    ...cornerVariables(values),
    ...motionVariables(motionOf(values)),
  ];

  return {
    accepted: true,
    outcome: fixes.length > 0 ? "fixed" : "passed",
    fixes,
    variables: Object.fromEntries(
      variables.flatMap(([name, value]) =>
        value === undefined ? [] : [[name, value]],
      ),
    ),
  };
}
