"use client";

import {
  StepperBehaviour,
  type StepperBehaviourProperties,
  type Stop,
  type TravelDirection,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type StepperProperties = Omit<
  StepperBehaviourProperties,
  "classNames" | "doneMark"
> & {
  className?: string | undefined;
};

const root =
  "group/stepper @container/stepper grid gap-3 font-house text-sign-ink";

const list =
  "relative grid rounded-control outline-none focus-visible:focus-ring grid-cols-[repeat(calc(var(--stop-count)-1),minmax(7rem,auto))_minmax(7rem,max-content)] @max-[34rem]/stepper:grid-cols-[repeat(calc(var(--stop-count)-1),minmax(0,1fr))_44px]";

const stop =
  "relative flex min-w-0 flex-col items-start gap-2.5 pr-6 last:pr-0";

const lineToNextStop = "absolute top-4 left-[22px] h-3 w-full bg-ahead-grey";

const travelledLine =
  "absolute inset-0 border-y-2 border-ink-edge bg-line-yellow [clip-path:inset(-2px_100%_-2px_0)] transition-[clip-path] duration-(--motion-travel) ease-(--ease-travel) data-travelled:[clip-path:inset(-2px_0_-2px_0)] group-data-[direction=back]/stepper:duration-(--motion-return) group-data-[direction=back]/stepper:ease-(--ease-settle) motion-reduce:transition-none";

const markAtRest =
  "relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-panel-white text-base leading-none font-extrabold tabular-nums transition-[background-color] duration-(--motion-quick) ease-(--ease-settle) motion-reduce:transition-none";

const markByState: Record<Stop["state"], string> = {
  done: "border-2 border-ink-edge bg-line-yellow text-on-yellow group-hover/stop:bg-yellow-deep",
  current:
    "border-[6px] border-line-yellow text-sign-ink shadow-[inset_0_0_0_2px_var(--color-ink-edge),0_0_0_3px_var(--color-ink-edge)]",
  ahead: "border-[6px] border-ahead-grey text-timetable-grey",
};

const arrivalByDirection: Record<TravelDirection, string> = {
  forward:
    "motion-safe:animate-stop-arrive motion-safe:[animation-delay:var(--motion-arrive-delay)]",
  back: "",
};

const doneAfterCurrent =
  "bg-panel-white text-sign-ink group-hover/stop:bg-stone-ground";

function markClassName(stop: Stop, arriving: TravelDirection | undefined) {
  return mergeClasses(
    markAtRest,
    markByState[stop.state],
    stop.state === "done" && stop.afterCurrent ? doneAfterCurrent : undefined,
    arriving ? arrivalByDirection[arriving] : undefined,
  );
}

function DoneMark() {
  return (
    <svg className="size-6" viewBox="8 8 30 30" fill="none" aria-hidden="true">
      <path
        d="M14 23l6 6 11-12"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Stepper({ className, ...properties }: StepperProperties) {
  return (
    <StepperBehaviour
      {...properties}
      doneMark={<DoneMark />}
      classNames={{
        root: mergeClasses(root, className),
        list,
        stop,
        lineToNextStop,
        stopButton:
          "group/stop -m-1 flex cursor-pointer flex-col items-start gap-2.5 rounded-control p-1 text-left transition-[translate] duration-(--motion-quick) ease-(--ease-settle) focus-visible:focus-ring active:translate-y-px active:duration-(--motion-depart) motion-reduce:transition-none",
        travelledLine,
        mark: markClassName,
        stopText: "grid max-w-56 min-w-0 gap-0.5 @max-[34rem]/stepper:sr-only",
        stopLabel:
          "line-clamp-2 text-lg leading-tight font-extrabold break-words decoration-2 underline-offset-4 group-hover/stop:underline",
        stopStatus: "truncate text-sm text-timetable-grey",
        position:
          "hidden items-baseline gap-2 text-sm text-timetable-grey @max-[34rem]/stepper:flex",
        positionLabel: "text-lg leading-tight font-extrabold text-sign-ink",
      }}
    />
  );
}
