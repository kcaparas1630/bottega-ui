import type { Variable } from "./colour-variables";
import type { Motion } from "./theme";

const workedOutFromTheTokensAbove: Variable[] = [
  ["--motion-arrive-delay", "calc(var(--motion-travel) * 0.78)"],
  [
    "--animate-stop-arrive",
    "stop-arrive var(--motion-arrive) var(--ease-arrive) both",
  ],
  [
    "--animate-mark-arrive",
    "mark-arrive var(--motion-arrive) var(--ease-arrive) both",
  ],
  ["--animate-field-shake", "field-shake var(--motion-shake) linear"],
];

const variablesByMotion: Record<Motion, Variable[]> = {
  default: [],
  reduced: [
    ["--motion-depart", "100ms"],
    ["--motion-quick", "200ms"],
    ["--motion-travel", "720ms"],
    ["--motion-arrive", "360ms"],
    ["--motion-return", "360ms"],
    ["--motion-shake", "360ms"],
    ["--motion-arrive-from", "0.92"],
    ["--motion-arrow-depart", "2px"],
    ["--motion-shake-reach", "3px"],
    ["--motion-shake-settle", "2px"],
    ["--ease-arrive", "cubic-bezier(0.22, 1, 0.36, 1)"],
    ...workedOutFromTheTokensAbove,
  ],
  off: [
    ["--motion-depart", "0ms"],
    ["--motion-quick", "0ms"],
    ["--motion-travel", "0ms"],
    ["--motion-arrive", "0ms"],
    ["--motion-return", "0ms"],
    ["--motion-shake", "0ms"],
    ["--motion-arrive-from", "1"],
    ["--motion-arrow-depart", "0px"],
    ["--motion-shake-reach", "0px"],
    ["--motion-shake-settle", "0px"],
    ["--motion-rise", "0px"],
    ["--animate-loading-travel", "none"],
    ["--animate-loading-fade", "none"],
    ...workedOutFromTheTokensAbove,
  ],
};

export function motionVariables(motion: Motion = "default") {
  return variablesByMotion[motion];
}
