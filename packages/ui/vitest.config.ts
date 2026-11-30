import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const chromiumRunner = {
  enabled: true,
  provider: playwright(),
  headless: true,
  instances: [{ browser: "chromium" as const }],
};

export default defineConfig({
  plugins: [tailwindcss()],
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
          include: ["src/**/*.browser.test.tsx"],
          browser: chromiumRunner,
        },
      },
      {
        extends: true,
        test: {
          name: "screenshots",
          include: ["src/**/*.screenshot.test.tsx"],
          browser: chromiumRunner,
        },
      },
    ],
  },
});
