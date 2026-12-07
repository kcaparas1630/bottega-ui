import {
  type FontFamilies,
  largestRadius,
  motions,
  smallestRadius,
  type Theme,
  type ThemeField,
  themeGroups,
} from "./theme";

export type ThemeRefusal = { field: string; reason: string };

const hexColour = /^#[0-9a-f]{6}$/i;

const fieldsByGroup = new Map(
  Object.entries(themeGroups).map(([group, { fields }]) => [
    group,
    new Map<string, ThemeField>(Object.entries(fields)),
  ]),
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function reasonToRefuse(
  field: ThemeField,
  value: unknown,
  fontFamilies: FontFamilies,
) {
  switch (field.kind) {
    case "colour": {
      return typeof value === "string" && hexColour.test(value)
        ? undefined
        : "must be a colour written as #rrggbb";
    }

    case "radius": {
      return Number.isInteger(value) &&
        Number(value) >= smallestRadius &&
        Number(value) <= largestRadius
        ? undefined
        : `must be a whole number from ${String(smallestRadius)} to ${String(largestRadius)}`;
    }

    case "fontFamily": {
      return typeof value === "string" && Object.hasOwn(fontFamilies, value)
        ? undefined
        : "must be one of the font families the host offers";
    }
  }
}

function refusalsInGroup(
  group: string,
  fields: ReadonlyMap<string, ThemeField>,
  value: unknown,
  fontFamilies: FontFamilies,
): ThemeRefusal[] {
  if (!isRecord(value)) {
    return [{ field: group, reason: "must be an object" }];
  }

  return Object.entries(value).flatMap(([name, fieldValue]) => {
    const field = fields.get(name);
    const reason =
      field === undefined
        ? "is not a field of a Theme"
        : reasonToRefuse(field, fieldValue, fontFamilies);

    return reason === undefined ? [] : [{ field: `${group}.${name}`, reason }];
  });
}

export function findRefusals(
  input: unknown,
  fontFamilies: FontFamilies,
): ThemeRefusal[] {
  if (!isRecord(input)) {
    return [{ field: "", reason: "a Theme must be an object" }];
  }

  return Object.entries(input).flatMap(([name, value]) => {
    if (name === "motion") {
      return motions.some((motion) => motion === value)
        ? []
        : [{ field: name, reason: `must be one of ${motions.join(", ")}` }];
    }

    const fields = fieldsByGroup.get(name);

    return fields === undefined
      ? [{ field: name, reason: "is not a field of a Theme" }]
      : refusalsInGroup(name, fields, value, fontFamilies);
  });
}

export function isAccepted(
  input: unknown,
  refusals: readonly ThemeRefusal[],
): input is Theme {
  return refusals.length === 0;
}
