import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const publicEntryPointsInSource = {
  "@bottega/ui/behaviour": path.resolve(
    import.meta.dirname,
    "src/behaviour/index.ts",
  ),
  "@bottega/ui/tokens": path.resolve(
    import.meta.dirname,
    "src/tokens/index.ts",
  ),
};

const chromiumRunner = {
  enabled: true,
  provider: playwright(),
  headless: true,
  instances: [{ browser: "chromium" as const }],
};

const stillChromiumRunner = {
  ...chromiumRunner,
  provider: playwright({ contextOptions: { reducedMotion: "reduce" } }),
  expect: {
    toMatchScreenshot: {
      comparatorName: "pixelmatch" as const,
      comparatorOptions: { threshold: 0, allowedMismatchedPixelRatio: 0 },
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
      "@base-ui/react/button",
    ],
  },
  test: {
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
