import {
  TextInputBehaviour,
  type TextInputBehaviourProperties,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";

export type TextInputProperties = TextInputBehaviourProperties;

const box =
  "h-12 w-full min-w-0 rounded-control border-2 border-sign-ink bg-panel-white px-3.5 font-house text-[17px] font-medium text-sign-ink outline-none transition-[border-color] duration-(--motion-quick) ease-out placeholder:text-timetable-grey selection:bg-line-yellow selection:text-sign-ink focus-visible:focus-ring data-invalid:border-signal-red data-invalid:shadow-[inset_0_0_0_1px_var(--color-signal-red)] data-invalid:focus-visible:shadow-[inset_0_0_0_1px_var(--color-signal-red),0_0_0_3px_var(--color-panel-white),0_0_0_6px_var(--color-sign-ink)] data-disabled:cursor-not-allowed data-disabled:border-disabled-border data-disabled:bg-disabled-fill data-disabled:text-timetable-grey motion-safe:group-data-shaking/field:animate-field-shake motion-reduce:transition-none";

export function TextInput({ className, ...properties }: TextInputProperties) {
  return (
    <TextInputBehaviour
      {...properties}
      className={mergeClasses(box, className)}
    />
  );
}
