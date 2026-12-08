export const motions = ["default", "reduced"] as const;

export type Motion = (typeof motions)[number];

export type Theme = {
  text?: { colour?: string; mutedColour?: string; fontFamily?: string };
  background?: { page?: string; panel?: string };
  border?: { colour?: string; radius?: number };
  colours?: { primary?: string; error?: string };
  motion?: Motion;
};

export type FontFamilies = Readonly<Record<string, string>>;

export type ThemeOptions = { fontFamilies?: FontFamilies };

export type ThemeRefusal = { field: string; reason: string };

export type ThemeFix = { field: string; from: string; to: string };

export type Variable = [name: `--${string}`, value: string | undefined];

export type FieldKind = "colour" | "fontFamily" | "radius";

export type ThemeField = { kind: FieldKind; description: string };

type PartName = keyof Omit<Theme, "motion">;

type KindFor<Value> = Value extends number ? "radius" : "colour" | "fontFamily";

type ThemeParts = {
  [Part in PartName]: {
    description: string;
    fields: {
      [Field in keyof Required<Theme>[Part]]-?: {
        kind: KindFor<Required<Required<Theme>[Part]>[Field]>;
        description: string;
      };
    };
  };
};

export type FieldPath = {
  [Part in PartName]: `${Part}.${keyof Required<Theme>[Part] & string}`;
}[PartName];

export const themeParts: ThemeParts = {
  text: {
    description: "The words on the page and the typeface they are set in.",
    fields: {
      colour: {
        kind: "colour",
        description:
          "The colour of body text, labels, titles and the arrows and checks drawn beside them. It must read clearly on both background colours, at a contrast of at least 4.5:1. Borders take this colour too unless border.colour is set.",
      },
      mutedColour: {
        kind: "colour",
        description:
          "The colour of quieter words: help text under a field, placeholders, descriptions and tabs that are not selected. It sits between text.colour and the backgrounds, and must still reach 4.5:1 on both.",
      },
      fontFamily: {
        kind: "fontFamily",
        description:
          "The typeface for every component, chosen from the names listed here.",
      },
    },
  },
  background: {
    description: "The two layers everything sits on.",
    fields: {
      page: {
        kind: "colour",
        description:
          "The page behind everything. Rows and quiet buttons also take this colour when hovered or selected. A dark value here makes a dark theme.",
      },
      panel: {
        kind: "colour",
        description:
          "The fill of panels, inputs, dialogs and quiet buttons, which sit on the page. Usually a little lighter than background.page.",
      },
    },
  },
  border: {
    description: "The edge drawn around every control and panel.",
    fields: {
      colour: {
        kind: "colour",
        description:
          "The colour of every border, the focus ring, and the solid fill of a pressed or checked control. Leave it out to follow text.colour. It must reach 3:1 on both background colours.",
      },
      radius: {
        kind: "radius",
        description:
          "How rounded the corners of buttons and inputs are, in pixels: 0 is square, 4 is the default, 12 is clearly rounded. Panels and tags follow in proportion.",
      },
    },
  },
  colours: {
    description: "The two colours that carry meaning.",
    fields: {
      primary: {
        kind: "colour",
        description:
          "The colour of the one main action on a screen and of progress already made. Buttons and progress lines in this colour are drawn with a border, so it needs no contrast with the backgrounds. The words on it are chosen for you.",
      },
      error: {
        kind: "colour",
        description:
          "The colour of an invalid field's border and message and of a destructive button. Keep it a red, and make it reach 4.5:1 on both background colours.",
      },
    },
  },
};

export const motionDescription =
  "How much the components move. default keeps every animation. reduced keeps them but slower and with no overshoot. A visitor's own reduced-motion setting is respected whichever is chosen.";
