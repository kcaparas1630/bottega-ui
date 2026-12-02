import {
  TextInputBehaviour,
  type TextInputBehaviourProperties,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";

export type TextInputProperties = TextInputBehaviourProperties;

const box =
  "inner-edge scroll-mb-(--field-clearance) h-12 w-full min-w-0 rounded-control border-2 border-sign-ink bg-panel-white px-3.5 font-house text-[17px] font-medium text-sign-ink outline-none transition-[border-color] duration-(--motion-quick) ease-(--ease-settle) placeholder:text-timetable-grey selection:bg-line-yellow selection:text-sign-ink focus-visible:focus-ring data-invalid:border-signal-red data-invalid:invalid-edge data-disabled:cursor-not-allowed data-disabled:border-disabled-border data-disabled:bg-disabled-fill data-disabled:text-timetable-grey motion-safe:group-data-shaking/field:animate-field-shake motion-reduce:transition-none";

export function TextInput({ className, ...properties }: TextInputProperties) {
  return (
    <TextInputBehaviour
      {...properties}
      className={mergeClasses(box, className)}
    />
  );
}
