import {
  type FontFamilies,
  largestRadius,
  motionDescription,
  motions,
  smallestRadius,
  type ThemeField,
  themeGroups,
  type ThemeOptions,
} from "./theme";

export type ThemeSchema = { [keyword: string]: unknown };

function schemaOfField(
  field: ThemeField,
  fontFamilies: FontFamilies,
): ThemeSchema {
  switch (field.kind) {
    case "colour": {
      return {
        type: "string",
        pattern: "^#[0-9a-fA-F]{6}$",
        description: field.description,
      };
    }

    case "radius": {
      return {
        type: "integer",
        minimum: smallestRadius,
        maximum: largestRadius,
        description: field.description,
      };
    }

    case "fontFamily": {
      return {
        type: "string",
        enum: Object.keys(fontFamilies),
        description: field.description,
      };
    }
  }
}

function isOffered(field: ThemeField, fontFamilies: FontFamilies) {
  return field.kind !== "fontFamily" || Object.keys(fontFamilies).length > 0;
}

function schemaOfGroup(
  description: string,
  fields: Readonly<Record<string, ThemeField>>,
  fontFamilies: FontFamilies,
): ThemeSchema {
  return {
    type: "object",
    description,
    additionalProperties: false,
    properties: Object.fromEntries(
      Object.entries(fields)
        .filter(([, field]) => isOffered(field, fontFamilies))
        .map(([name, field]) => [name, schemaOfField(field, fontFamilies)]),
    ),
  };
}

export function themeSchema(options: ThemeOptions = {}): ThemeSchema {
  const fontFamilies = options.fontFamilies ?? {};

  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    title: "Theme",
    type: "object",
    description:
      "The values that restyle every bottega-ui component. Every field is optional: one left out keeps the house value. Colours are written as #rrggbb.",
    additionalProperties: false,
    properties: {
      ...Object.fromEntries(
        Object.entries(themeGroups).map(([name, { description, fields }]) => [
          name,
          schemaOfGroup(description, fields, fontFamilies),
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
