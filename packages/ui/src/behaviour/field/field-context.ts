import { createContext, useContext } from "react";

export type FieldCondition = {
  invalid: boolean;
  disabled: boolean;
};

export const FieldConditionContext = createContext<FieldCondition>({
  invalid: false,
  disabled: false,
});

export function useFieldCondition() {
  return useContext(FieldConditionContext);
}
