import { createContext, useContext, type ReactNode } from "react";

export type RadioGroupCondition = {
  invalid: boolean;
  disabled: boolean;
};

export const RadioGroupConditionContext = createContext<RadioGroupCondition>({
  invalid: false,
  disabled: false,
});

export function useRadioGroupCondition() {
  return useContext(RadioGroupConditionContext);
}

export function isShown(content: ReactNode) {
  return (
    content !== undefined &&
    content !== null &&
    content !== false &&
    content !== ""
  );
}
