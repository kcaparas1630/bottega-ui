import { onTestFinished } from "vitest";

export function setTokenOnRoot(token: `--${string}`, value: string) {
  document.documentElement.style.setProperty(token, value);
  onTestFinished(() => {
    document.documentElement.style.removeProperty(token);
  });
}
