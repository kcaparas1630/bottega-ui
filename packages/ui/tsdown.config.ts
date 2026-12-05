import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/behaviour/index.ts", "src/tokens/index.ts"],
  format: "esm",
  dts: true,
  unbundle: true,
  copy: [
    { from: "src/tokens/styles.css", to: "dist" },
    { from: "src/tokens/fonts", to: "dist" },
    { from: "accessibility", to: "dist" },
  ],
});
