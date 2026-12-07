import {
  RadioBehaviour,
  type RadioBehaviourProperties,
  type RadioClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type RadioProperties = Omit<RadioBehaviourProperties, "classNames"> & {
  className?: string | undefined;
  classNames?: RadioClassNames | undefined;
};

const root = "group/radio grid content-start font-house text-sign-ink";

const label =
  "group/choice flex min-h-11 w-fit cursor-pointer items-center gap-3 py-1.5 group-data-disabled/radio:cursor-not-allowed";

const ring =
  "inner-edge grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink-edge bg-panel-white text-sign-ink outline-none transition-[background-color,translate] duration-(--motion-quick) ease-(--ease-settle) group-hover/choice:not-data-disabled:bg-stone-ground focus-visible:focus-ring group-active/choice:not-data-disabled:translate-y-px not-data-disabled:data-invalid:border-signal-red not-data-disabled:data-invalid:invalid-edge data-disabled:border-disabled-border data-disabled:bg-disabled-fill data-disabled:text-timetable-grey motion-reduce:transition-none";

const mark =
  "block size-2.5 rounded-full bg-ink-edge group-data-disabled/radio:bg-timetable-grey transition-[scale,opacity] duration-(--motion-arrive) ease-(--ease-arrive) data-starting-style:scale-(--motion-arrive-from) data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--motion-quick) motion-reduce:transition-none";

const labelText =
  "text-body-large leading-snug font-bold group-data-disabled/radio:text-timetable-grey";

const help =
  "-mt-1 pb-1.5 pl-9 text-sm leading-5 font-medium text-timetable-grey";

export function Radio({
  className,
  classNames = {},
  ...properties
}: RadioProperties) {
  return (
    <RadioBehaviour
      {...properties}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        label: mergeClasses(label, classNames.label),
        ring: mergeClasses(ring, classNames.ring),
        mark: mergeClasses(mark, classNames.mark),
        labelText: mergeClasses(labelText, classNames.labelText),
        help: mergeClasses(help, classNames.help),
      }}
    />
  );
}
