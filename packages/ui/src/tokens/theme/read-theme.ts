import { fieldKinds } from "./field-kinds";
import {
  type FontFamilies,
  motions,
  type ThemeField,
  themeParts,
  type ThemeRefusal,
} from "./theme";

export type CheckedValues = ReadonlyMap<string, string | number>;

type Reading =
  | { path: string; value: string | number }
  | { path: string; reasonToRefuse: string };

const mostRefusals = 20;
const longestFieldName = 64;
const notAField = "is not a field of a Theme";

const fieldsByPart = new Map(
  Object.entries(themeParts).map(([part, { fields }]) => [
    part,
    new Map<string, ThemeField>(Object.entries(fields)),
  ]),
);

function isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readField(
  path: string,
  field: ThemeField | undefined,
  value: unknown,
  fontFamilies: FontFamilies,
): Reading {
  if (field === undefined) {
    return { path, reasonToRefuse: notAField };
  }

  const kind = fieldKinds[field.kind];
  const read = kind.read(value, fontFamilies);

  return read === undefined
    ? { path, reasonToRefuse: kind.reasonToRefuse }
    : { path, value: read };
}

function readMotion(value: unknown): Reading {
  const motion = motions.find((known) => known === value);

  return motion === undefined
    ? { path: "motion", reasonToRefuse: `must be one of ${motions.join(", ")}` }
    : { path: "motion", value: motion };
}

function readPart(
  part: string,
  value: unknown,
  fontFamilies: FontFamilies,
): Reading[] {
  const fields = fieldsByPart.get(part);

  if (fields === undefined) {
    return [{ path: part, reasonToRefuse: notAField }];
  }

  if (!isObject(value)) {
    return [{ path: part, reasonToRefuse: "must be an object" }];
  }

  return Object.entries(value).map(([name, fieldValue]) =>
    readField(`${part}.${name}`, fields.get(name), fieldValue, fontFamilies),
  );
}

export function readTheme(input: unknown, fontFamilies: FontFamilies) {
  const readings: Reading[] = isObject(input)
    ? Object.entries(input).flatMap(([name, value]) =>
        name === "motion"
          ? [readMotion(value)]
          : readPart(name, value, fontFamilies),
      )
    : [{ path: "", reasonToRefuse: "a Theme must be an object" }];
  const values = new Map<string, string | number>();
  const refusals: ThemeRefusal[] = [];

  for (const reading of readings) {
    if ("value" in reading) {
      values.set(reading.path, reading.value);
    } else if (refusals.length < mostRefusals) {
      refusals.push({
        field: reading.path.slice(0, longestFieldName),
        reason: reading.reasonToRefuse,
      });
    }
  }

  return { values: values satisfies CheckedValues, refusals };
}
