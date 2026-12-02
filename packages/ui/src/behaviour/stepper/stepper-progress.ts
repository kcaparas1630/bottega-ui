"use client";

import { useLayoutEffect, useRef } from "react";

export type StopState = "done" | "current" | "ahead";

export type TravelDirection = "forward" | "back";

export type StatusNames = {
  done: string;
  current: string;
  next: string;
  later: string;
};

export type Stop = {
  label: string;
  state: StopState;
  status: string;
  position: number;
  afterCurrent: boolean;
};

export type StepperProgressOptions = {
  steps: readonly string[];
  current: number;
  reached?: number | undefined;
  complete?: boolean | undefined;
  statusNames?: Partial<StatusNames> | undefined;
};

export type StepperProgress = {
  stops: Stop[];
  positionStop: Stop | undefined;
  direction: TravelDirection;
  hasMoved: boolean;
  complete: boolean;
};

const englishStatusNames: StatusNames = {
  done: "Done",
  current: "In progress",
  next: "Next",
  later: "Later",
};

function stateOf(
  index: number,
  current: number,
  furthest: number,
  complete: boolean,
): StopState {
  if (index === current && !complete) {
    return "current";
  }

  return complete || index < furthest ? "done" : "ahead";
}

function statusOf(
  index: number,
  firstAhead: number,
  state: StopState,
  names: StatusNames,
) {
  if (state === "done") {
    return names.done;
  }

  if (state === "current") {
    return names.current;
  }

  return index === firstAhead ? names.next : names.later;
}

export function useStepperProgress({
  steps,
  current,
  reached = current,
  complete = false,
  statusNames,
}: StepperProgressOptions): StepperProgress {
  const furthest = Math.max(current, reached);
  const firstAhead = Math.max(current + 1, furthest);
  const names = { ...englishStatusNames, ...statusNames };
  const whereNow = complete ? steps.length : current;
  const previousWhereNow = useRef(whereNow);
  const hasMoved = useRef(false);
  const direction: TravelDirection =
    whereNow < previousWhereNow.current ? "back" : "forward";
  const movedNow = whereNow !== previousWhereNow.current;

  useLayoutEffect(() => {
    if (previousWhereNow.current !== whereNow) {
      hasMoved.current = true;
    }

    previousWhereNow.current = whereNow;
  }, [whereNow]);

  const stops = steps.map((label, index) => {
    const state = stateOf(index, current, furthest, complete);

    return {
      label,
      state,
      status: statusOf(index, firstAhead, state, names),
      position: index + 1,
      afterCurrent: !complete && index > current,
    };
  });

  return {
    stops,
    positionStop:
      stops.find((stop) => stop.state === "current") ?? stops.at(-1),
    direction,
    hasMoved: hasMoved.current || movedNow,
    complete,
  };
}
