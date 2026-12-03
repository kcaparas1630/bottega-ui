import { createContext, useContext, type ReactNode } from "react";

export type CheckboxGroupCondition = {
  invalid: boolean;
  disabled: boolean;
};

export const CheckboxGroupConditionContext =
  createContext<CheckboxGroupCondition>({ invalid: false, disabled: false });

export function useCheckboxGroupCondition() {
  return useContext(CheckboxGroupConditionContext);
}

export function isShown(content: ReactNode) {
  return (
    content !== undefined &&
    content !== null &&
    content !== false &&
    content !== ""
  );
}
