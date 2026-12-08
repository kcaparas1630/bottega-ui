import type { FieldKind, FontFamilies } from "./theme";

type KindOfField = {
  reasonToRefuse: string;
  read: (
    value: unknown,
    fontFamilies: FontFamilies,
  ) => string | number | undefined;
  schema: (fontFamilies: FontFamilies) => Record<string, unknown>;
};

const hexColour = "^#[0-9a-fA-F]{6}$";
const smallestRadius = 0;
const largestRadius = 12;

export const fieldKinds: Record<FieldKind, KindOfField> = {
  colour: {
    reasonToRefuse: "must be a colour written as #rrggbb",
    read: (value) =>
      typeof value === "string" && new RegExp(hexColour).test(value)
        ? value.toLowerCase()
        : undefined,
    schema: () => ({ type: "string", pattern: hexColour }),
  },
  radius: {
    reasonToRefuse: `must be a whole number from ${String(smallestRadius)} to ${String(largestRadius)}`,
    read: (value) =>
      typeof value === "number" &&
      Number.isInteger(value) &&
      value >= smallestRadius &&
      value <= largestRadius
        ? value
        : undefined,
    schema: () => ({
      type: "integer",
      minimum: smallestRadius,
      maximum: largestRadius,
    }),
  },
  fontFamily: {
    reasonToRefuse: "must be one of the font families the host offers",
    read: (value, fontFamilies) =>
      typeof value === "string" && Object.hasOwn(fontFamilies, value)
        ? value
        : undefined,
    schema: (fontFamilies) => ({
      type: "string",
      enum: Object.keys(fontFamilies),
    }),
  },
};
