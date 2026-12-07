import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { mergeClasses } from "../src/tokens";

const stylesheet = readFileSync(
  path.resolve(import.meta.dirname, "../src/tokens/styles.css"),
  "utf8",
);

function readTokenNames(namespace: string) {
  return [
    ...stylesheet.matchAll(new RegExp(`--${namespace}-([a-z-]+):`, "g")),
  ].map((match) => match[1] ?? "");
}

test.each(readTokenNames("color"))(
  "a host's class overrides the package's house colour %s",
  (colour) => {
    expect(mergeClasses(`bg-${colour}`, "bg-sky-500")).toBe("bg-sky-500");
  },
);

test.each(readTokenNames("radius"))(
  "a host's class overrides the package's %s corner radius",
  (radius) => {
    expect(mergeClasses(`rounded-${radius}`, "rounded-none")).toBe(
      "rounded-none",
    );
  },
);

test.each(readTokenNames("font"))(
  "a host's class overrides the package's %s face",
  (face) => {
    expect(mergeClasses(`font-${face}`, "font-serif")).toBe("font-serif");
  },
);

test.each(readTokenNames("text"))(
  "a host's class overrides the package's %s type size, and a colour beside it is kept",
  (size) => {
    expect(mergeClasses(`text-${size}`, "text-sm")).toBe("text-sm");
    expect(mergeClasses(`text-${size}`, "text-sky-500")).toBe(
      `text-${size} text-sky-500`,
    );
  },
);

test.each(readTokenNames("spacing"))(
  "a host's class overrides the package's %s size",
  (size) => {
    expect(mergeClasses(`size-${size}`, "size-6")).toBe("size-6");
  },
);

test("the package's type sizes and its mark size are tokens", () => {
  expect(readTokenNames("text")).toEqual([
    "code",
    "label",
    "body-large",
    "panel-title",
  ]);
  expect(readTokenNames("spacing")).toEqual(["mark"]);
});
