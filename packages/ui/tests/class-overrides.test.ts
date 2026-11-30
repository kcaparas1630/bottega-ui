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
