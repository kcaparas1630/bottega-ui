import "vitest/browser";

declare module "vitest/browser" {
  interface BrowserCommands {
    emulateMotionPreference: (
      preference: "reduce" | "no-preference",
    ) => Promise<void>;
  }
}
