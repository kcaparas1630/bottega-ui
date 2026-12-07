import {
  SelectBehaviour,
  type SelectBehaviourProperties,
  type SelectClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import { controlBox } from "./control-box";

export type SelectProperties = Omit<
  SelectBehaviourProperties,
  "classNames" | "arrowMark" | "doneMark"
> & {
  className?: string | undefined;
  classNames?: SelectClassNames | undefined;
};

const trigger = mergeClasses(
  controlBox,
  "flex min-h-12 cursor-pointer items-center justify-between gap-3 py-2.5 text-left leading-snug hover:not-data-disabled:bg-stone-ground",
);

const value = "min-w-0 break-words data-placeholder:text-timetable-grey";

const arrow =
  "shrink-0 text-sign-ink transition-[rotate] duration-(--motion-quick) ease-(--ease-settle) in-data-open:rotate-180 in-data-disabled:text-timetable-grey motion-reduce:transition-none";

const positioner = "z-50 outline-none";

const popup =
  "max-h-[min(var(--available-height),20rem)] w-(--anchor-width) overflow-y-auto rounded-control border-2 border-sign-ink bg-panel-white py-1 font-house outline-none transition-[opacity,translate] duration-(--motion-quick) ease-(--ease-settle) data-starting-style:-translate-y-1 data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--motion-depart) motion-reduce:transition-none";

const option =
  "grid min-h-12 cursor-pointer grid-cols-[1rem_1fr] items-center gap-2.5 px-3.5 py-3 text-body-large leading-snug font-medium text-sign-ink outline-none select-none data-highlighted:bg-stone-ground data-disabled:cursor-not-allowed data-disabled:text-timetable-grey";

const optionMark = "col-start-1 grid place-items-center";

const optionText = "col-start-2 min-w-0 break-words";

function ArrowMark() {
  return (
    <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 6 8 10.5 12.5 6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DoneMark() {
  return (
    <svg className="size-4" viewBox="8 8 30 30" fill="none" aria-hidden="true">
      <path
        d="M14 23l6 6 11-12"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Select({
  className,
  classNames = {},
  ...properties
}: SelectProperties) {
  return (
    <SelectBehaviour
      {...properties}
      arrowMark={<ArrowMark />}
      doneMark={<DoneMark />}
      classNames={{
        trigger: mergeClasses(trigger, className, classNames.trigger),
        value: mergeClasses(value, classNames.value),
        arrow: mergeClasses(arrow, classNames.arrow),
        positioner: mergeClasses(positioner, classNames.positioner),
        popup: mergeClasses(popup, classNames.popup),
        option: mergeClasses(option, classNames.option),
        optionMark: mergeClasses(optionMark, classNames.optionMark),
        optionText: mergeClasses(optionText, classNames.optionText),
      }}
    />
  );
}
