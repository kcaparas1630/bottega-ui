"use client";

import {
  ComboboxBehaviour,
  type ComboboxBehaviourProperties,
  type ComboboxClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import { controlBox } from "./control-box";

export type ComboboxProperties = Omit<
  ComboboxBehaviourProperties,
  "classNames" | "arrowMark" | "clearMark" | "doneMark"
> & {
  className?: string | undefined;
  classNames?: ComboboxClassNames | undefined;
};

const control = mergeClasses(
  controlBox,
  "flex min-h-12 items-center gap-1 pe-1.5 focus-within:focus-ring has-[button:focus-visible]:shadow-none",
);

const input =
  "min-w-0 flex-1 self-stretch bg-transparent py-2.5 leading-snug text-sign-ink outline-none placeholder:text-timetable-grey disabled:cursor-not-allowed disabled:text-timetable-grey";

const iconButton =
  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-control text-sign-ink outline-none hover:bg-stone-ground focus-visible:focus-ring disabled:cursor-not-allowed disabled:text-timetable-grey disabled:hover:bg-transparent";

const arrow = mergeClasses(
  iconButton,
  "[&>svg]:transition-[rotate] [&>svg]:duration-(--motion-quick) [&>svg]:ease-(--ease-settle) data-open:[&>svg]:rotate-180 motion-reduce:[&>svg]:transition-none",
);

const positioner = "z-50 outline-none";

const popup =
  "max-h-[min(var(--available-height),20rem)] w-(--anchor-width) overflow-y-auto rounded-control border-2 border-sign-ink bg-panel-white py-1 font-house outline-none transition-[opacity,translate] duration-(--motion-quick) ease-(--ease-settle) data-starting-style:-translate-y-1 data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--motion-depart) motion-reduce:transition-none";

const option =
  "grid min-h-12 cursor-pointer grid-cols-[1rem_1fr] items-center gap-2.5 px-3.5 py-3 text-body-large leading-snug font-medium text-sign-ink outline-none select-none data-highlighted:bg-stone-ground data-disabled:cursor-not-allowed data-disabled:text-timetable-grey";

const optionMark = "col-start-1 grid place-items-center";

const optionText = "col-start-2 min-w-0 break-words";

const match = "font-extrabold";

const empty =
  "px-3.5 py-3 text-body-large leading-snug font-medium text-timetable-grey empty:hidden";

const status = "sr-only";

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

function ClearMark() {
  return (
    <svg
      className="size-3.5"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 3l12 12M15 3 3 15"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="square"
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

export function Combobox({
  className,
  classNames = {},
  ...properties
}: ComboboxProperties) {
  return (
    <ComboboxBehaviour
      {...properties}
      arrowMark={<ArrowMark />}
      clearMark={<ClearMark />}
      doneMark={<DoneMark />}
      classNames={{
        control: mergeClasses(control, className, classNames.control),
        input: mergeClasses(input, classNames.input),
        clear: mergeClasses(iconButton, classNames.clear),
        arrow: mergeClasses(arrow, classNames.arrow),
        positioner: mergeClasses(positioner, classNames.positioner),
        popup: mergeClasses(popup, classNames.popup),
        option: mergeClasses(option, classNames.option),
        optionMark: mergeClasses(optionMark, classNames.optionMark),
        optionText: mergeClasses(optionText, classNames.optionText),
        match: mergeClasses(match, classNames.match),
        empty: mergeClasses(empty, classNames.empty),
        status: mergeClasses(status, classNames.status),
      }}
    />
  );
}
