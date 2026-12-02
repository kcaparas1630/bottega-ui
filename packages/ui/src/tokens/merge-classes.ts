import { extendTailwindMerge } from "tailwind-merge";

export const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      font: ["house"],
      radius: ["control", "panel", "tag"],
    },
  },
});
