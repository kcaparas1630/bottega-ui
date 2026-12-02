import {
  TextareaBehaviour,
  type TextareaBehaviourProperties,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";
import { controlBox } from "./control-box";

export type TextareaProperties = TextareaBehaviourProperties;

const box = mergeClasses(controlBox, "block resize-none py-2.5 leading-6");

const count =
  "justify-self-end text-sm leading-5 font-medium text-timetable-grey tabular-nums data-over-limit:font-bold data-over-limit:text-signal-red";

export function Textarea({
  className,
  countClassName,
  ...properties
}: TextareaProperties) {
  return (
    <TextareaBehaviour
      {...properties}
      className={mergeClasses(box, className)}
      countClassName={mergeClasses(count, countClassName)}
    />
  );
}
