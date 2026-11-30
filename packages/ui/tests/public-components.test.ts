import { expect, test } from "vitest";

test("a host app imports every proving component from the package by name", async () => {
  const components: Record<string, unknown> = await import("@bottega/ui");

  expect(typeof components.Button).toBe("function");
  expect(typeof components.Field).toBe("function");
  expect(typeof components.TextInput).toBe("function");
  expect(typeof components.Stepper).toBe("function");
});
