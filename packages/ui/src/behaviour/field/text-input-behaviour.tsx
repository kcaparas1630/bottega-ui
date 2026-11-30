import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";

export type TextInputBehaviourProperties = ComponentProps<"input">;

export function TextInputBehaviour(properties: TextInputBehaviourProperties) {
  return <BaseInput type="text" {...properties} />;
}
