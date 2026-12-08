import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { expect, test } from "vitest";
import { themeSchema, themeVariables } from "../src/tokens";

test("an empty Theme is accepted and changes nothing", () => {
  expect(themeVariables({})).toEqual({
    accepted: true,
    outcome: "passed",
    variables: {},
    fixes: [],
  });
});

function refusedFields(
  input: unknown,
  options?: Parameters<typeof themeVariables>[1],
) {
  const result = themeVariables(input, options);

  return result.accepted ? [] : result.refusals.map(({ field }) => field);
}

test.each([
  ["a key no Theme has", { shadow: "#000000" }, "shadow"],
  ["a field its part does not have", { text: { size: 20 } }, "text.size"],
  ["a colour by name", { colours: { primary: "red" } }, "colours.primary"],
  ["a colour in short form", { text: { colour: "#fff" } }, "text.colour"],
  [
    "a colour with an alpha part",
    { background: { page: "#ffffff80" } },
    "background.page",
  ],
  ["a radius above the largest", { border: { radius: 13 } }, "border.radius"],
  ["a radius below zero", { border: { radius: -1 } }, "border.radius"],
  ["a radius that is not whole", { border: { radius: 4.5 } }, "border.radius"],
  ["a radius written as text", { border: { radius: "4" } }, "border.radius"],
  ["a motion no Theme has", { motion: "fast" }, "motion"],
  ["a part that is not an object", { text: "#000000" }, "text"],
  [
    "a font family when the host offers none",
    { text: { fontFamily: "serif" } },
    "text.fontFamily",
  ],
])("a Theme with %s is refused, naming the field", (_, input, field) => {
  expect(refusedFields(input)).toEqual([field]);
});

test.each([
  ["a list", []],
  ["nothing", null],
  ["text", "{}"],
  ["a number", 4],
])("%s in place of a Theme is refused", (_, input) => {
  expect(themeVariables(input).accepted).toBe(false);
});

test("a font family is refused unless it is one the host offers, including names every object has", () => {
  const fontFamilies = { serif: "Georgia, serif" };

  expect(
    refusedFields({ text: { fontFamily: "mono" } }, { fontFamilies }),
  ).toEqual(["text.fontFamily"]);
  expect(
    refusedFields({ text: { fontFamily: "constructor" } }, { fontFamilies }),
  ).toEqual(["text.fontFamily"]);
  expect(
    refusedFields({ text: { fontFamily: "serif" } }, { fontFamilies }),
  ).toEqual([]);
});

test("every refused field of a Theme is named, not only the first", () => {
  expect(
    refusedFields({
      colours: { primary: "blue", error: "#b01e14" },
      border: { radius: 40 },
      motion: "reduced",
    }),
  ).toEqual(["colours.primary", "border.radius"]);
});

test.each([
  ["a second declaration", "red; background-image:url(https://example.com/x)"],
  ["a closing brace", "#ffffff} html{display:none"],
  ["a url", "url(https://example.com/x)"],
  ["a variable", "var(--color-sign-ink)"],
  ["a colour followed by more", "#ffffff;color:red"],
  ["a colour on a second line", "#ffffff\n;color:red"],
])("a colour that carries %s is refused", (_, value) => {
  expect(refusedFields({ colours: { primary: value } })).toEqual([
    "colours.primary",
  ]);
});

test("a Theme parsed from text cannot reach an object's own prototype", () => {
  const input: unknown = JSON.parse(
    '{"__proto__":{"motion":"off"},"constructor":{}}',
  );

  expect(refusedFields(input)).toEqual(["__proto__", "constructor"]);
});

function variablesOf(
  input: unknown,
  options?: Parameters<typeof themeVariables>[1],
): Record<string, string> {
  const result = themeVariables(input, options);

  if (!result.accepted) {
    throw new Error(
      `The Theme was refused: ${JSON.stringify(result.refusals)}`,
    );
  }

  return result.variables;
}

test("each colour of a Theme sets the token the components read it from, in lower case", () => {
  const variables = variablesOf({
    text: { colour: "#101820", mutedColour: "#4A5560" },
    background: { page: "#F4F1EA", panel: "#FFFDF8" },
    border: { colour: "#203040" },
    colours: { primary: "#1D4ED8", error: "#A01010" },
  });

  expect(variables).toMatchObject({
    "--color-sign-ink": "#101820",
    "--color-timetable-grey": "#4a5560",
    "--color-stone-ground": "#f4f1ea",
    "--color-panel-white": "#fffdf8",
    "--color-ink-edge": "#203040",
    "--color-line-yellow": "#1d4ed8",
    "--color-signal-red": "#a01010",
  });
});

test("a border colour left out follows the text colour", () => {
  expect(variablesOf({ text: { colour: "#101820" } })).toMatchObject({
    "--color-sign-ink": "#101820",
    "--color-ink-edge": "#101820",
  });
});

test("a field left out sets no token of its own", () => {
  const variables = variablesOf({ text: { mutedColour: "#4a5560" } });

  expect(variables).toEqual({ "--color-timetable-grey": "#4a5560" });
});

function channelsOf(colour: string) {
  return [1, 3, 5].map((start) =>
    Number.parseInt(colour.slice(start, start + 2), 16),
  );
}

function luminanceOf(colour: string) {
  const [red = 0, green = 0, blue = 0] = channelsOf(colour).map((channel) => {
    const share = channel / 255;

    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastBetween(one: string, other: string) {
  const [lighter = 0, darker = 0] = [luminanceOf(one), luminanceOf(other)].sort(
    (first, second) => second - first,
  );

  return (lighter + 0.05) / (darker + 0.05);
}

function tokenValue(variables: Record<string, string>, token: string) {
  const colour = variables[token];

  if (colour === undefined) {
    throw new Error(`The Theme set no ${token}.`);
  }

  return colour;
}

test("the contrast sum these tests check with gives the figures WCAG publishes", () => {
  expect(contrastBetween("#000000", "#ffffff")).toBeCloseTo(21, 5);
  expect(contrastBetween("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
});

test.each([
  ["a light primary", "#ffd166"],
  ["a mid blue primary", "#1d4ed8"],
  ["a dark primary", "#0b1f4b"],
  ["a black primary", "#000000"],
  ["a white primary", "#ffffff"],
])(
  "%s gets a hover shade a person can tell from it, and words that reach 4.5:1 on both",
  (_, primary) => {
    const variables = variablesOf({ colours: { primary } });
    const hover = tokenValue(variables, "--color-yellow-deep");
    const words = tokenValue(variables, "--color-on-yellow");

    expect(contrastBetween(hover, primary)).toBeGreaterThanOrEqual(1.1);
    expect(contrastBetween(words, primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastBetween(words, hover)).toBeGreaterThanOrEqual(4.5);
  },
);

const darkTheme = {
  text: { colour: "#f2f2ee", mutedColour: "#b4b4ac" },
  background: { page: "#101214", panel: "#1b1e21" },
  colours: { primary: "#f2b90c", error: "#ff8a80" },
};

test("a changed error colour gets its own hover shade and readable words", () => {
  const variables = variablesOf({
    ...darkTheme,
    colours: { error: "#ffb4ab" },
  });
  const hover = tokenValue(variables, "--color-signal-red-deep");
  const words = tokenValue(variables, "--color-on-red");

  expect(hover).not.toBe("#ffb4ab");
  expect(contrastBetween(words, "#ffb4ab")).toBeGreaterThanOrEqual(4.5);
  expect(contrastBetween(words, hover)).toBeGreaterThanOrEqual(4.5);
});

test("the words on a fill are the Theme's own text or panel colour, never a third colour", () => {
  const variables = variablesOf({
    ...darkTheme,
    colours: { primary: "#1d4ed8", error: "#ffb4ab" },
  });

  expect(tokenValue(variables, "--color-on-yellow")).toBe("#f2f2ee");
  expect(tokenValue(variables, "--color-on-red")).toBe("#1b1e21");
});

test("a hover shade is darker than its colour on a light page and lighter on a dark one", () => {
  const onLight = variablesOf({
    background: { page: "#f4f1ea" },
    colours: { primary: "#1d4ed8" },
  });
  const onDark = variablesOf({
    ...darkTheme,
    colours: { ...darkTheme.colours, primary: "#1d4ed8" },
  });

  expect(luminanceOf(tokenValue(onLight, "--color-yellow-deep"))).toBeLessThan(
    luminanceOf("#1d4ed8"),
  );
  expect(
    luminanceOf(tokenValue(onDark, "--color-yellow-deep")),
  ).toBeGreaterThan(luminanceOf("#1d4ed8"));
});

test("under a light Theme the dim is the text colour", () => {
  const variables = variablesOf({ text: { colour: "#101820" } });

  expect(tokenValue(variables, "--color-dim")).toBe("#101820");
});

test.each([
  [
    "a light Theme",
    { text: { colour: "#101820" }, background: { page: "#f4f1ea" } },
    "#f4f1ea",
  ],
  ["a dark Theme", darkTheme, "#101214"],
])(
  "under %s the part of a line still ahead reaches 3:1 on the page, and the disabled fill stays close to the page",
  (_, theme, page) => {
    const variables = variablesOf(theme);

    expect(
      contrastBetween(tokenValue(variables, "--color-ahead-grey"), page),
    ).toBeGreaterThanOrEqual(3);
    expect(
      contrastBetween(tokenValue(variables, "--color-disabled-fill"), page),
    ).toBeLessThan(1.5);
    expect(
      contrastBetween(tokenValue(variables, "--color-disabled-border"), page),
    ).toBeGreaterThan(
      contrastBetween(tokenValue(variables, "--color-disabled-fill"), page),
    );
  },
);

test.each([
  [0, "0px", "0px", "0px"],
  [4, "4px", "6px", "3px"],
  [8, "8px", "12px", "6px"],
  [12, "12px", "18px", "9px"],
])(
  "a border radius of %i rounds controls, panels and tags in the house proportions",
  (radius, control, panel, tag) => {
    expect(variablesOf({ border: { radius } })).toEqual({
      "--radius-control": control,
      "--radius-panel": panel,
      "--radius-tag": tag,
    });
  },
);

test("a font family sets the house face to the stack the host gave for that name", () => {
  const fontFamilies = { serif: 'Georgia, "Times New Roman", serif' };

  expect(
    variablesOf({ text: { fontFamily: "serif" } }, { fontFamilies }),
  ).toEqual({
    "--font-house": 'Georgia, "Times New Roman", serif',
  });
});

const stylesheet = readFileSync(
  path.resolve(import.meta.dirname, "../src/tokens/styles.css"),
  "utf8",
);

function readHouseTokens() {
  const declarations = stylesheet.matchAll(/^ {2}(--[a-z0-9-]+):\s*([^;]+);/gm);

  return new Map(
    [...declarations].map(([, name = "", value = ""]) => [
      name,
      value.replaceAll(/\s+/g, " "),
    ]),
  );
}

const houseTokens = readHouseTokens();

function houseValueOf(token: string) {
  const value = houseTokens.get(token);

  if (value === undefined) {
    throw new Error(`The stylesheet has no ${token}.`);
  }

  return value;
}

function durationsIn(variables: Record<string, string>) {
  return Object.entries(variables).filter(([, value]) => /^\d+ms$/.test(value));
}

test("default motion changes nothing", () => {
  expect(variablesOf({ motion: "default" })).toEqual({});
});

test("reduced motion makes every duration it sets longer than the house's, and arrives with no overshoot", () => {
  const variables = variablesOf({ motion: "reduced" });

  expect(durationsIn(variables).length).toBeGreaterThan(0);

  for (const [token, duration] of durationsIn(variables)) {
    expect(Number.parseInt(duration)).toBeGreaterThan(
      Number.parseInt(houseValueOf(token)),
    );
  }

  expect(tokenValue(variables, "--ease-arrive")).toBe(
    houseValueOf("--ease-settle"),
  );
});

test("a Theme cannot turn motion off: only default and reduced are motions", () => {
  expect(refusedFields({ motion: "off" })).toEqual(["motion"]);
  expect(JSON.stringify(themeSchema())).toContain(
    '"enum":["default","reduced"]',
  );
});

test("reduced motion leaves the loading mark as the stylesheet has it", () => {
  const variables = variablesOf({ motion: "reduced" });

  expect(
    Object.keys(variables).filter((token) => token.includes("loading")),
  ).toEqual([]);
});

test("reduced motion sends again the tokens the stylesheet works out from the ones it changed, unchanged", () => {
  const variables = variablesOf({ motion: "reduced" });

  for (const token of [
    "--motion-arrive-delay",
    "--animate-stop-arrive",
    "--animate-mark-arrive",
    "--animate-field-shake",
  ]) {
    expect([token, variables[token]]).toEqual([token, houseValueOf(token)]);
  }
});

const everyField = {
  text: { colour: "#101820", mutedColour: "#4a5560", fontFamily: "serif" },
  background: { page: "#f4f1ea", panel: "#fffdf8" },
  border: { colour: "#203040", radius: 8 },
  colours: { primary: "#1d4ed8", error: "#a01010" },
};

test.each(["default", "reduced"])(
  "every token a Theme with %s motion sets is one the stylesheet declares",
  (motion) => {
    const variables = variablesOf(
      { ...everyField, motion },
      { fontFamilies: { serif: "Georgia, serif" } },
    );

    expect(
      Object.keys(variables).filter((token) => !houseTokens.has(token)),
    ).toEqual([]);
  },
);

const offeredFontFamilies = { serif: "Georgia, serif", system: "system-ui" };

function schemaAccepts(input: unknown) {
  return new Ajv2020({ strict: true }).validate(
    themeSchema({ fontFamilies: offeredFontFamilies }),
    input,
  );
}

const refusedThemes: [string, unknown][] = [
  ["a key no Theme has", { shadow: "#000000" }],
  ["a field its part does not have", { text: { size: 20 } }],
  ["a colour by name", { colours: { primary: "red" } }],
  ["a colour in short form", { text: { colour: "#fff" } }],
  [
    "a colour that carries a second declaration",
    { colours: { error: "#ffffff;color:red" } },
  ],
  ["a colour that ends its line", { background: { panel: "#ffffff\n" } }],
  ["a radius above the largest", { border: { radius: 13 } }],
  ["a radius that is not whole", { border: { radius: 4.5 } }],
  ["a radius written as text", { border: { radius: "4" } }],
  ["a motion no Theme has", { motion: "fast" }],
  ["a part that is not an object", { text: "#000000" }],
  ["a part that is a list", { colours: [] }],
  ["a font family the host does not offer", { text: { fontFamily: "mono" } }],
  ["a list", []],
  ["nothing", null],
];

const acceptedThemes: [string, unknown][] = [
  ["nothing set", {}],
  ["an empty part", { text: {} }],
  ["every field set", { ...everyField, motion: "reduced" }],
  ["colours in capitals", { colours: { primary: "#1D4ED8" } }],
  ["the squarest and roundest corners", { border: { radius: 0 } }],
  ["a dark Theme", darkTheme],
];

test.each(refusedThemes)(
  "the schema and the check both refuse a Theme with %s",
  (_, input) => {
    expect(schemaAccepts(input)).toBe(false);
    expect(
      themeVariables(input, { fontFamilies: offeredFontFamilies }).accepted,
    ).toBe(false);
  },
);

test.each(acceptedThemes)(
  "the schema and the check both accept a Theme with %s",
  (_, input) => {
    expect(schemaAccepts(input)).toBe(true);
    expect(
      themeVariables(input, { fontFamilies: offeredFontFamilies }).accepted,
    ).toBe(true);
  },
);

function descriptionsMissingIn(schema: unknown, at = "Theme"): string[] {
  if (typeof schema !== "object" || schema === null) {
    return [];
  }

  const own = "description" in schema ? [] : [at];
  const properties =
    "properties" in schema &&
    typeof schema.properties === "object" &&
    schema.properties !== null
      ? Object.entries(schema.properties)
      : [];

  return [
    ...own,
    ...properties.flatMap(([name, property]) =>
      descriptionsMissingIn(property, `${at}.${name}`),
    ),
  ];
}

test("the schema describes the Theme, each of its parts and each of the ten fields", () => {
  const schema = themeSchema({ fontFamilies: offeredFontFamilies });

  expect(descriptionsMissingIn(schema)).toEqual([]);
  expect(JSON.stringify(schema).match(/"description"/g)).toHaveLength(15);
});

test("the schema offers the host's font families by name, and no font family when the host has none", () => {
  expect(
    JSON.stringify(themeSchema({ fontFamilies: offeredFontFamilies })),
  ).toContain('"enum":["serif","system"]');
  expect(JSON.stringify(themeSchema())).not.toContain("fontFamily");
});

test("the schema is plain data that survives being sent as JSON", () => {
  const schema = themeSchema({ fontFamilies: offeredFontFamilies });

  expect(JSON.parse(JSON.stringify(schema))).toEqual(schema);
});

function inheriting(values: object): unknown {
  return Object.create(values);
}

test.each([
  ["a value its object inherits", { text: inheriting({ colour: "red;x:y" }) }],
  [
    "a value behind a hidden property",
    { text: Object.defineProperty({}, "colour", { value: "red;x:y" }) },
  ],
  [
    "a radius its object inherits",
    { border: inheriting({ radius: "1px;x:y" }) },
  ],
  ["a motion it inherits", inheriting({ motion: "fast" })],
])("a Theme with %s sets nothing from it", (_, input) => {
  expect(themeVariables(input)).toEqual({
    accepted: true,
    outcome: "passed",
    variables: {},
    fixes: [],
  });
});

test("a value that changes between being checked and being read is read as it was checked", () => {
  const colours = ["#101820", "red;x:y", "red;x:y", "red;x:y"];
  const text = {
    get colour() {
      return colours.shift();
    },
  };

  expect(variablesOf({ text })["--color-sign-ink"]).toBe("#101820");
});

test("a Theme with thousands of wrong keys names only the first few, each cut short", () => {
  const input = Object.fromEntries(
    Array.from({ length: 5000 }, (_, index) => [
      `${"x".repeat(500)}${String(index)}`,
      1,
    ]),
  );
  const result = themeVariables(input);
  const refusals = result.accepted ? [] : result.refusals;

  expect(refusals.length).toBeGreaterThan(0);
  expect(refusals.length).toBeLessThanOrEqual(20);
  expect(
    Math.max(...refusals.map(({ field }) => field.length)),
  ).toBeLessThanOrEqual(64);
});

test.each([["#3b82f6"], ["#e8590c"], ["#ff00ff"]])(
  "a mid-tone primary of %s that reads at 4.5:1 keeps reading at 4.5:1 when hovered",
  (primary) => {
    const variables = variablesOf({ colours: { primary } });
    const words = tokenValue(variables, "--color-on-yellow");

    expect(contrastBetween(words, primary)).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastBetween(words, tokenValue(variables, "--color-yellow-deep")),
    ).toBeGreaterThanOrEqual(4.5);
  },
);

test.each([["#8899aa"], ["#cccccc"]])(
  "with a border colour of %s the words on the ink edge read at 4.5:1",
  (colour) => {
    const variables = variablesOf({ border: { colour } });

    expect(
      contrastBetween(tokenValue(variables, "--color-on-ink-edge"), colour),
    ).toBeGreaterThanOrEqual(4.5);
  },
);

test("with no border colour set the ink edge is the text colour, and the words on it take the panel colour", () => {
  const variables = variablesOf(darkTheme);

  expect(tokenValue(variables, "--color-on-ink-edge")).toBe("#1b1e21");
});

test("a Theme that sets no border, text or panel colour leaves the words on the ink edge to the stylesheet", () => {
  expect(
    variablesOf({
      text: { mutedColour: "#55554e" },
      background: { page: "#f4f1ea" },
      colours: { primary: "#1d4ed8", error: "#a01010" },
      border: { radius: 8 },
      motion: "reduced",
    })["--color-on-ink-edge"],
  ).toBeUndefined();
});

test("in the house design the words on the ink edge are Panel White", () => {
  expect(houseValueOf("--color-on-ink-edge")).toBe("var(--color-panel-white)");
});

test("under a dark Theme the dim is darker than the page, so the page itself darkens behind a dialog", () => {
  expect(
    luminanceOf(tokenValue(variablesOf(darkTheme), "--color-dim")),
  ).toBeLessThan(luminanceOf("#101214"));
});

test("a light page colour leaves the house hover shades as the stylesheet has them", () => {
  const variables = variablesOf({ background: { page: "#f4f1ea" } });

  expect(variables["--color-yellow-deep"]).toBeUndefined();
  expect(variables["--color-signal-red-deep"]).toBeUndefined();
});

const nothingLeftAtTheHouseValue = {
  text: { colour: "#101820", mutedColour: "#4a5560" },
  background: { page: "#f4f1ea", panel: "#fffdf8" },
  colours: { primary: "#1d4ed8", error: "#a01010" },
};

test.each([
  [
    "the text colour",
    "--color-sign-ink",
    { text: { mutedColour: "#4a5560" } },
    (colour: string) => ({ text: { colour, mutedColour: "#4a5560" } }),
  ],
  [
    "the muted colour",
    "--color-timetable-grey",
    { text: { colour: "#101820" } },
    (colour: string) => ({ text: { colour: "#101820", mutedColour: colour } }),
  ],
  [
    "the page colour",
    "--color-stone-ground",
    { background: { panel: "#fffdf8" } },
    (colour: string) => ({ background: { page: colour, panel: "#fffdf8" } }),
  ],
  [
    "the panel colour",
    "--color-panel-white",
    { background: { page: "#f4f1ea" } },
    (colour: string) => ({ background: { page: "#f4f1ea", panel: colour } }),
  ],
  [
    "the primary colour",
    "--color-line-yellow",
    { colours: { error: "#a01010" } },
    (colour: string) => ({ colours: { primary: colour, error: "#a01010" } }),
  ],
  [
    "the error colour",
    "--color-signal-red",
    { colours: { primary: "#1d4ed8" } },
    (colour: string) => ({ colours: { primary: "#1d4ed8", error: colour } }),
  ],
])(
  "leaving out %s gives the same worked-out colours as setting it to its value in the stylesheet",
  (_, token, leftOut, spelledOut) => {
    const withoutIt = variablesOf({
      ...nothingLeftAtTheHouseValue,
      ...leftOut,
    });
    const withIt = variablesOf({
      ...nothingLeftAtTheHouseValue,
      ...spelledOut(houseValueOf(token)),
    });

    expect(Object.keys(withoutIt).length).toBeGreaterThan(5);
    expect(withIt).toMatchObject(withoutIt);
  },
);

test("a Theme whose words all read at 4.5:1 or better on what they sit on passes, with nothing fixed", () => {
  const result = themeVariables(
    { ...everyField, motion: "reduced" },
    { fontFamilies: { serif: "Georgia, serif" } },
  );

  expect(result).toMatchObject({
    accepted: true,
    outcome: "passed",
    fixes: [],
  });
});

test("a muted colour just short of 4.5:1 on the page is moved toward black until it reads, and the fix is reported", () => {
  expect(themeVariables({ text: { mutedColour: "#777777" } })).toEqual({
    accepted: true,
    outcome: "fixed",
    variables: { "--color-timetable-grey": "#696969" },
    fixes: [{ field: "text.mutedColour", from: "#777777", to: "#696969" }],
  });
});

test("a muted colour too far from 4.5:1 for a fix is refused, naming each colour it sits on and the contrast it reaches there", () => {
  expect(themeVariables({ text: { mutedColour: "#aaaaaa" } })).toEqual({
    accepted: false,
    outcome: "refused",
    refusals: [
      {
        field: "text.mutedColour",
        reason:
          "text.mutedColour #aaaaaa reads at 1.95:1 on background.page #ecece6, and words need 4.5:1",
      },
      {
        field: "text.mutedColour",
        reason:
          "text.mutedColour #aaaaaa reads at 2.32:1 on background.panel #ffffff, and words need 4.5:1",
      },
    ],
  });
});

test("under a dark Theme a muted colour just short of 4.5:1 on the panel is moved toward white, 4.23:1 to 4.53:1", () => {
  const result = themeVariables({
    ...darkTheme,
    text: { ...darkTheme.text, mutedColour: "#808080" },
  });

  expect(result).toMatchObject({
    outcome: "fixed",
    variables: { "--color-timetable-grey": "#858585" },
    fixes: [{ field: "text.mutedColour", from: "#808080", to: "#858585" }],
  });
});

test("a border colour whose words read at 4.47:1 on it is moved toward black until they read at 4.60:1", () => {
  expect(themeVariables({ border: { colour: "#777777" } })).toEqual({
    accepted: true,
    outcome: "fixed",
    variables: {
      "--color-ink-edge": "#757575",
      "--color-on-ink-edge": "#ffffff",
    },
    fixes: [{ field: "border.colour", from: "#777777", to: "#757575" }],
  });
});

test("a fix moves a colour at most a fifth of the way toward black or white: #858585 is fixed, #868686 is refused", () => {
  expect(themeVariables({ text: { mutedColour: "#858585" } })).toMatchObject({
    outcome: "fixed",
    fixes: [{ field: "text.mutedColour", from: "#858585", to: "#6a6a6a" }],
  });
  expect(themeVariables({ text: { mutedColour: "#868686" } })).toMatchObject({
    outcome: "refused",
  });
});

test("a primary colour whose words read at 4.29:1 on it is moved toward black until they read at 4.60:1 on it and 5.74:1 on its hover shade", () => {
  expect(themeVariables({ colours: { primary: "#7a7a7a" } })).toEqual({
    accepted: true,
    outcome: "fixed",
    variables: {
      "--color-line-yellow": "#757575",
      "--color-yellow-deep": "#666666",
      "--color-on-yellow": "#ffffff",
    },
    fixes: [{ field: "colours.primary", from: "#7a7a7a", to: "#757575" }],
  });
});

test("an error colour that reads at 3.80:1 as a message on the page is moved toward black until it reads at 4.53:1", () => {
  expect(themeVariables({ colours: { error: "#e03131" } })).toMatchObject({
    outcome: "fixed",
    variables: { "--color-signal-red": "#ca2c2c" },
    fixes: [{ field: "colours.error", from: "#e03131", to: "#ca2c2c" }],
  });
});

test("every colour a Theme needs fixed is reported, each with its own fix", () => {
  expect(
    themeVariables({
      text: { mutedColour: "#777777" },
      colours: { error: "#e03131" },
    }),
  ).toMatchObject({
    outcome: "fixed",
    fixes: [
      { field: "text.mutedColour", from: "#777777", to: "#696969" },
      { field: "colours.error", from: "#e03131", to: "#ca2c2c" },
    ],
  });
});

test("a text colour that leaves no words readable on the house primary colour is refused, naming the primary and its hover shade", () => {
  expect(themeVariables({ text: { colour: "#666666" } })).toEqual({
    accepted: false,
    outcome: "refused",
    refusals: [
      {
        field: "colours.primary",
        reason:
          "text.colour #666666 reads at 3.20:1 on colours.primary #f2b90c, and words need 4.5:1",
      },
      {
        field: "colours.primary",
        reason:
          "text.colour #666666 reads at 2.45:1 on the hover shade of colours.primary #d4a20b, and words need 4.5:1",
      },
    ],
  });
});
