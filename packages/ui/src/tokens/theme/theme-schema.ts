import { fieldKinds } from "./field-kinds";
import {
  type FontFamilies,
  motionDescription,
  motions,
  type ThemeField,
  type ThemeOptions,
  themeParts,
} from "./theme";

function isOffered(field: ThemeField, fontFamilies: FontFamilies) {
  return field.kind !== "fontFamily" || Object.keys(fontFamilies).length > 0;
}

function schemaOfPart(
  description: string,
  fields: Readonly<Record<string, ThemeField>>,
  fontFamilies: FontFamilies,
) {
  return {
    type: "object",
    description,
    additionalProperties: false,
    properties: Object.fromEntries(
      Object.entries(fields)
        .filter(([, field]) => isOffered(field, fontFamilies))
        .map(([name, field]) => [
          name,
          {
            ...fieldKinds[field.kind].schema(fontFamilies),
            description: field.description,
          },
        ]),
    ),
  };
}

export function themeSchema(
  options: ThemeOptions = {},
): Record<string, unknown> {
  const fontFamilies = options.fontFamilies ?? {};

  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    title: "Theme",
    type: "object",
    description:
      "The values that restyle every bottega-ui component. Every field is optional: one left out keeps the house value. Colours are written as #rrggbb. Words must read at 4.5:1 or better on whatever they sit on: a colour a little short of that is moved toward black or white and reported as a fix, and a Theme that needs more is refused.",
    additionalProperties: false,
    properties: {
      ...Object.fromEntries(
        Object.entries(themeParts).map(([name, { description, fields }]) => [
          name,
          schemaOfPart(description, fields, fontFamilies),
        ]),
      ),
      motion: {
        type: "string",
        enum: [...motions],
        description: motionDescription,
      },
    },
  };
}
