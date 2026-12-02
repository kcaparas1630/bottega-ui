import { expect, test } from "vitest";

test("an ejected button finds its behaviour through the package's public behaviour entry point", async () => {
  const behaviour: Record<string, unknown> =
    await import("@bottega/ui/behaviour");

  expect(typeof behaviour.ButtonBehaviour).toBe("function");
});

test("an ejected component finds class merging through the package's public tokens entry point", async () => {
  const tokens: Record<string, unknown> = await import("@bottega/ui/tokens");

  expect(typeof tokens.mergeClasses).toBe("function");
});
