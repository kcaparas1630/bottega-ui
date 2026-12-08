import { themeVariables } from "bottega-ui/tokens";
import { onTestFinished } from "vitest";

export function setTokenOnRoot(token: string, value: string) {
  document.documentElement.style.setProperty(token, value);
  onTestFinished(() => {
    document.documentElement.style.removeProperty(token);
  });
}

export function setThemeOnRoot(theme: unknown) {
  const result = themeVariables(theme);

  if (!result.accepted) {
    throw new Error(
      `The Theme was refused: ${JSON.stringify(result.refusals)}`,
    );
  }

  for (const [token, value] of Object.entries(result.variables)) {
    setTokenOnRoot(token, value);
  }
}
