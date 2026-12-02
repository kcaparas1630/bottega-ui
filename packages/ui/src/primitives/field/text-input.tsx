import {
  TextInputBehaviour,
  type TextInputBehaviourProperties,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";
import { controlBox } from "./control-box";

export type TextInputProperties = TextInputBehaviourProperties;

const box = mergeClasses(controlBox, "h-12");

export function TextInput({ className, ...properties }: TextInputProperties) {
  return (
    <TextInputBehaviour
      {...properties}
      className={mergeClasses(box, className)}
    />
  );
}
