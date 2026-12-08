import type { Motion, Variable } from "./theme";

const workedOutFromMotionTokens: Variable[] = [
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
    ...workedOutFromMotionTokens,
  ],
};

export function motionVariables(motion: Motion) {
  return variablesByMotion[motion];
}
