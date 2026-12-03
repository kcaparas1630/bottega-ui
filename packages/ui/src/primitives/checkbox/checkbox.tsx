import {
  CheckboxBehaviour,
  type CheckboxBehaviourProperties,
  type CheckboxClassNames,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";
import { DoneMark, ErrorMark, MixedMark } from "./marks";

export type CheckboxProperties = Omit<
  CheckboxBehaviourProperties,
  "classNames" | "doneMark" | "mixedMark" | "errorMark"
> & {
  className?: string | undefined;
  classNames?: CheckboxClassNames | undefined;
};

const root = "group/checkbox grid content-start gap-1 font-house text-sign-ink";

const label =
  "group/choice flex min-h-11 w-fit cursor-pointer items-center gap-3 py-1.5 group-data-disabled/checkbox:cursor-not-allowed";

const box =
  "inner-edge grid size-6 shrink-0 place-items-center rounded-control border-2 border-sign-ink bg-panel-white text-sign-ink outline-none transition-[background-color,translate] duration-(--motion-quick) ease-(--ease-settle) group-hover/choice:not-data-disabled:bg-stone-ground focus-visible:focus-ring group-active/choice:not-data-disabled:translate-y-px not-data-disabled:data-checked:bg-line-yellow not-data-disabled:data-mixed:bg-line-yellow group-hover/choice:not-data-disabled:data-checked:bg-yellow-deep group-hover/choice:not-data-disabled:data-mixed:bg-yellow-deep group-data-invalid/checkbox:border-signal-red group-data-invalid/checkbox:invalid-edge data-disabled:border-disabled-border data-disabled:bg-disabled-fill data-disabled:text-timetable-grey motion-reduce:transition-none";

const mark =
  "grid place-items-center transition-[scale,opacity] duration-(--motion-arrive) ease-(--ease-arrive) data-starting-style:scale-(--motion-arrive-from) data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--motion-quick) motion-reduce:transition-none";

const labelText =
  "text-[17px] leading-snug font-bold group-data-disabled/checkbox:text-timetable-grey";

const help = "pl-9 text-sm leading-5 font-medium text-timetable-grey";

const error =
  "flex items-start gap-1.5 pl-9 text-sm leading-5 font-bold text-signal-red";

export function Checkbox({
  className,
  classNames = {},
  ...properties
}: CheckboxProperties) {
  return (
    <CheckboxBehaviour
      {...properties}
      doneMark={<DoneMark />}
      mixedMark={<MixedMark />}
      errorMark={<ErrorMark />}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        label: mergeClasses(label, classNames.label),
        box: mergeClasses(box, classNames.box),
        mark: mergeClasses(mark, classNames.mark),
        labelText: mergeClasses(labelText, classNames.labelText),
        help: mergeClasses(help, classNames.help),
        error: mergeClasses(error, classNames.error),
      }}
    />
  );
}
