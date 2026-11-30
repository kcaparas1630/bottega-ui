import { extendTailwindMerge } from "tailwind-merge";

export const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "line-yellow",
        "yellow-deep",
        "signal-red",
        "signal-red-deep",
        "line-green",
        "stone-ground",
        "panel-white",
        "sign-ink",
        "timetable-grey",
        "ahead-grey",
        "disabled-fill",
        "disabled-border",
      ],
      font: ["house"],
      radius: ["control", "panel", "tag"],
    },
  },
});
