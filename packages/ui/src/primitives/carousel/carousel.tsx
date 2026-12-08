"use client";

import {
  CarouselBehaviour,
  CarouselSlideBehaviour,
  type CarouselBehaviourProperties,
  type CarouselClassNames,
  type CarouselDirection,
  type CarouselSlideBehaviourProperties,
  type CarouselStopState,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type CarouselProperties = Omit<
  CarouselBehaviourProperties,
  "classNames" | "previousMark" | "nextMark" | "doneMark"
> & {
  className?: string | undefined;
  classNames?: CarouselClassNames | undefined;
};

export type CarouselSlideProperties = CarouselSlideBehaviourProperties;

const root = "group/carousel grid gap-4 font-house text-sign-ink";

const slides =
  "relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-control outline-none [scrollbar-width:none] focus-visible:focus-ring motion-safe:scroll-smooth";

const slide = "min-w-0 shrink-0 basis-full snap-start";

const controls = "flex items-center gap-4";

const moveButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-control border-2 border-ink-edge bg-panel-white text-sign-ink transition-[background-color,color] duration-(--motion-quick) ease-(--ease-settle) hover:not-disabled:bg-stone-ground focus-visible:focus-ring active:not-disabled:bg-ink-edge active:not-disabled:text-panel-white active:not-disabled:duration-(--motion-depart) disabled:cursor-not-allowed disabled:border-disabled-border disabled:bg-disabled-fill disabled:text-timetable-grey motion-reduce:transition-none";

const position = "grid min-w-0 flex-1 justify-items-center gap-2";

const line =
  "relative flex h-3 w-full max-w-72 items-center justify-between bg-ahead-grey";

const travelledLine =
  "absolute inset-0 border-y-2 border-ink-edge bg-line-yellow [clip-path:inset(-2px_calc((1-var(--travelled))*100%)_-2px_0)] transition-[clip-path] duration-(--motion-travel) ease-(--ease-travel) group-data-[direction=back]/carousel:duration-(--motion-return) group-data-[direction=back]/carousel:ease-(--ease-settle) motion-reduce:transition-none";

const stopAtRest =
  "relative z-10 grid size-6 shrink-0 place-items-center rounded-full bg-panel-white text-sign-ink";

const stopByState: Record<CarouselStopState, string> = {
  done: "border-2 border-ink-edge bg-line-yellow text-on-yellow",
  current:
    "border-[5px] border-line-yellow shadow-[inset_0_0_0_2px_var(--color-ink-edge),0_0_0_2px_var(--color-ink-edge)]",
  ahead: "border-[5px] border-ahead-grey",
};

const arrivalByDirection: Record<CarouselDirection, string> = {
  forward:
    "motion-safe:animate-stop-arrive motion-safe:[animation-delay:var(--motion-arrive-delay)]",
  back: "",
};

const positionText =
  "text-sm leading-5 font-medium text-timetable-grey tabular-nums";

function MoveMark({ towards }: { towards: "previous" | "next" }) {
  return (
    <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={
          towards === "next" ? "M6 3.5 10.5 8 6 12.5" : "M10 3.5 5.5 8l4.5 4.5"
        }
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
    <svg className="size-3" viewBox="8 8 30 30" fill="none" aria-hidden="true">
      <path
        d="M14 23l6 6 11-12"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Carousel({
  className,
  classNames = {},
  ...properties
}: CarouselProperties) {
  return (
    <CarouselBehaviour
      {...properties}
      previousMark={<MoveMark towards="previous" />}
      nextMark={<MoveMark towards="next" />}
      doneMark={<DoneMark />}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        slides: mergeClasses(slides, classNames.slides),
        slide: mergeClasses(slide, classNames.slide),
        controls: mergeClasses(controls, classNames.controls),
        previous: mergeClasses(moveButton, classNames.previous),
        next: mergeClasses(moveButton, classNames.next),
        position: mergeClasses(position, classNames.position),
        line: mergeClasses(line, classNames.line),
        travelledLine: mergeClasses(travelledLine, classNames.travelledLine),
        stop: (state, arriving) =>
          mergeClasses(
            stopAtRest,
            stopByState[state],
            arriving ? arrivalByDirection[arriving] : undefined,
            classNames.stop?.(state, arriving),
          ),
        positionText: mergeClasses(positionText, classNames.positionText),
      }}
    />
  );
}

export function CarouselSlide(properties: CarouselSlideProperties) {
  return <CarouselSlideBehaviour {...properties} />;
}
