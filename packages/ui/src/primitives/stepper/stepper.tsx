import {
  StepperBehaviour,
  type StepperBehaviourProperties,
  type Stop,
  type TravelDirection,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";

export type StepperProperties = Omit<
  StepperBehaviourProperties,
  "classNames" | "doneMark"
> & {
  className?: string | undefined;
};

const root =
  "group/stepper @container/stepper grid gap-3 font-house text-sign-ink";

const line =
  "relative before:absolute before:top-4 before:left-[22px] before:h-3 before:w-[calc((var(--stop-count)-1)/var(--stop-count)*100%)] before:bg-ahead-grey @max-[34rem]/stepper:before:w-[calc(100%-44px)]";

const travelled =
  "absolute top-4 left-[22px] h-3 w-[calc((var(--stop-count)-1)/var(--stop-count)*100%)] border-y-2 border-sign-ink bg-line-yellow [clip-path:inset(-2px_calc((1-var(--travelled))*100%)_-2px_0)] transition-[clip-path] duration-(--motion-travel) ease-(--ease-travel) group-data-[direction=back]/stepper:duration-(--motion-return) group-data-[direction=back]/stepper:ease-(--ease-settle) motion-reduce:transition-none @max-[34rem]/stepper:w-[calc(100%-44px)]";

const list =
  "relative grid grid-cols-[repeat(var(--stop-count),minmax(0,1fr))] @max-[34rem]/stepper:grid-cols-[repeat(calc(var(--stop-count)-1),minmax(0,1fr))_44px]";

const markAtRest =
  "relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-panel-white text-base leading-none font-extrabold tabular-nums transition-[background-color] duration-(--motion-quick) ease-(--ease-settle) motion-reduce:transition-none";

const markByState: Record<Stop["state"], string> = {
  done: "border-2 border-sign-ink bg-line-yellow text-sign-ink",
  current:
    "border-[6px] border-line-yellow text-sign-ink shadow-[inset_0_0_0_2px_var(--color-sign-ink),0_0_0_3px_var(--color-sign-ink)]",
  ahead: "border-[6px] border-ahead-grey text-timetable-grey",
};

const arrivalByDirection: Record<TravelDirection, string> = {
  forward:
    "motion-safe:animate-stop-arrive motion-safe:[animation-delay:var(--motion-arrive-delay)]",
  back: "",
};

function markClassName(stop: Stop, arriving: TravelDirection | undefined) {
  return mergeClasses(
    markAtRest,
    markByState[stop.state],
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
        line,
        travelled,
        list,
        stop: "grid content-start justify-items-start gap-2.5",
        mark: markClassName,
        stopText: "grid gap-0.5 @max-[34rem]/stepper:sr-only",
        stopLabel: "text-lg leading-tight font-extrabold",
        stopStatus: "text-sm text-timetable-grey",
        position:
          "hidden items-baseline gap-2 text-sm text-timetable-grey @max-[34rem]/stepper:flex",
        positionLabel: "text-lg leading-tight font-extrabold text-sign-ink",
      }}
    />
  );
}
