import { extendTailwindMerge } from "tailwind-merge";

export const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      font: ["house"],
      radius: ["control", "panel", "tag"],
      spacing: ["mark"],
      text: ["code", "label", "body-large", "panel-title"],
    },
  },
});
