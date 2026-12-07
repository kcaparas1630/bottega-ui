import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import type { BrowserCommand } from "vitest/node";

const emulateMotionPreference: BrowserCommand<
  [preference: "reduce" | "no-preference"]
> = async (context, preference) => {
  if (context.provider.name !== "playwright") {
    throw new Error(
      "Motion preference can only be emulated through Playwright.",
    );
  }

  await context.page.emulateMedia({ reducedMotion: preference });
};

const publicEntryPointsInSource = {
  "bottega-ui/behaviour": path.resolve(
    import.meta.dirname,
    "src/behaviour/index.ts",
  ),
  "bottega-ui/tokens": path.resolve(import.meta.dirname, "src/tokens/index.ts"),
  "bottega-ui/highlight": path.resolve(
    import.meta.dirname,
    "src/behaviour/code-block/highlight/index.ts",
  ),
};

const chromiumRunner = {
  enabled: true,
  commands: { emulateMotionPreference },
  provider: playwright(),
  headless: true,
  instances: [{ browser: "chromium" as const }],
  viewport: { width: 1280, height: 800 },
};

const stillChromiumRunner = {
  ...chromiumRunner,
  provider: playwright({ contextOptions: { reducedMotion: "reduce" } }),
  expect: {
    toMatchScreenshot: {
      comparatorName: "pixelmatch" as const,
      comparatorOptions: { threshold: 0, allowedMismatchedPixelRatio: 0 },
      screenshotOptions: { animations: "disabled" as const },
    },
  },
};

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { dedupe: ["react", "react-dom"] },
  optimizeDeps: {
    include: [
      "react",
      "react/jsx-dev-runtime",
      "react-dom",
      "react-dom/client",
      "@base-ui/react/accordion",
      "@base-ui/react/button",
      "@base-ui/react/checkbox",
      "@base-ui/react/checkbox-group",
      "@base-ui/react/combobox",
      "@base-ui/react/field",
      "@base-ui/react/fieldset",
      "@base-ui/react/input",
      "@base-ui/react/menu",
      "@base-ui/react/popover",
      "@base-ui/react/radio",
      "@base-ui/react/radio-group",
      "@base-ui/react/select",
      "@base-ui/react/switch",
      "@base-ui/react/toast",
    ],
  },
  test: {
    reporters: ["default", "./tests/harness/keyboard-record-reporter.ts"],
    projects: [
      {
        extends: true,
        test: {
          name: "host",
          include: ["tests/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          name: "browser",
          alias: publicEntryPointsInSource,
          include: ["src/**/*.browser.test.tsx"],
          browser: chromiumRunner,
        },
      },
      {
        extends: true,
        test: {
          name: "screenshots",
          alias: publicEntryPointsInSource,
          include: ["src/**/*.screenshot.test.tsx"],
          browser: stillChromiumRunner,
        },
      },
    ],
  },
});
