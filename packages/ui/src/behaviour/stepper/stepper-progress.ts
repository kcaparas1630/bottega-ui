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
};

export type StepperProgressOptions = {
  steps: readonly string[];
  current: number;
  complete?: boolean | undefined;
  statusNames?: Partial<StatusNames> | undefined;
};

export type StepperProgress = {
  stops: Stop[];
  positionStop: Stop | undefined;
  travelled: number;
  direction: TravelDirection;
  hasMoved: boolean;
};

const englishStatusNames: StatusNames = {
  done: "Done",
  current: "In progress",
  next: "Next",
  later: "Later",
};

function stateOf(index: number, current: number, complete: boolean): StopState {
  if (complete || index < current) {
    return "done";
  }

  return index === current ? "current" : "ahead";
}

function statusOf(
  index: number,
  current: number,
  state: StopState,
  names: StatusNames,
) {
  if (state === "done") {
    return names.done;
  }

  if (state === "current") {
    return names.current;
  }

  return index === current + 1 ? names.next : names.later;
}

export function useStepperProgress({
  steps,
  current,
  complete = false,
  statusNames,
}: StepperProgressOptions): StepperProgress {
  const names = { ...englishStatusNames, ...statusNames };
  const reached = complete ? steps.length : current;
  const previousReached = useRef(reached);
  const hasMoved = useRef(false);
  const direction: TravelDirection =
    reached < previousReached.current ? "back" : "forward";
  const movedNow = reached !== previousReached.current;

  useLayoutEffect(() => {
    if (previousReached.current !== reached) {
      hasMoved.current = true;
    }

    previousReached.current = reached;
  }, [reached]);

  const stops = steps.map((label, index) => {
    const state = stateOf(index, current, complete);

    return {
      label,
      state,
      status: statusOf(index, current, state, names),
      position: index + 1,
    };
  });
  const lastIndex = Math.max(steps.length - 1, 1);

  return {
    stops,
    positionStop:
      stops.find((stop) => stop.state === "current") ?? stops.at(-1),
    travelled: complete ? 1 : Math.min(current / lastIndex, 1),
    direction,
    hasMoved: hasMoved.current || movedNow,
  };
}
