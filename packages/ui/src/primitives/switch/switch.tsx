import {
  SwitchBehaviour,
  type SwitchBehaviourProperties,
  type SwitchClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type SwitchProperties = Omit<SwitchBehaviourProperties, "classNames"> & {
  className?: string | undefined;
  classNames?: SwitchClassNames | undefined;
};

const root = "group/switch grid content-start gap-1 font-house text-sign-ink";

const label =
  "group/choice flex min-h-11 w-fit cursor-pointer items-center gap-4 py-1.5 group-data-disabled/switch:cursor-not-allowed";

const labelText =
  "text-body-large leading-snug font-bold group-data-disabled/switch:text-timetable-grey";

const line =
  "inner-edge relative flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-sign-ink bg-ahead-grey p-0.5 outline-none transition-[background-color,translate] duration-(--motion-quick) ease-(--ease-settle) focus-visible:focus-ring group-active/choice:not-data-disabled:translate-y-px not-data-disabled:data-checked:bg-sign-ink data-disabled:border-disabled-border data-disabled:bg-disabled-fill motion-reduce:transition-none";

const thumb =
  "block size-4 rounded-full bg-panel-white transition-[translate,background-color] duration-(--motion-return) ease-(--ease-settle) data-checked:translate-x-5 data-checked:duration-(--motion-travel) data-checked:ease-(--ease-arrive) group-not-data-disabled/switch:group-hover/choice:bg-stone-ground group-not-data-disabled/switch:group-active/choice:bg-timetable-grey group-not-data-disabled/switch:group-active/choice:duration-(--motion-depart) motion-reduce:transition-none";

const help = "text-sm leading-5 font-medium text-timetable-grey";

export function Switch({
  className,
  classNames = {},
  ...properties
}: SwitchProperties) {
  return (
    <SwitchBehaviour
      {...properties}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        label: mergeClasses(label, classNames.label),
        labelText: mergeClasses(labelText, classNames.labelText),
        line: mergeClasses(line, classNames.line),
        thumb: mergeClasses(thumb, classNames.thumb),
        help: mergeClasses(help, classNames.help),
      }}
    />
  );
}
