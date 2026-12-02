"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { useFieldCondition } from "./field-context";

export type TextInputBehaviourProperties = ComponentProps<"input">;

export function TextInputBehaviour(properties: TextInputBehaviourProperties) {
  const { invalid, disabled } = useFieldCondition();

  return (
    <BaseInput
      type="text"
      {...properties}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
    />
  );
}
