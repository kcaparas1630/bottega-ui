"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  useStepperProgress,
  type Stop,
  type StepperProgressOptions,
  type TravelDirection,
} from "./stepper-progress";

type StopCountStyle = CSSProperties & Record<"--stop-count", number>;

export type StepperClassNames = {
  root?: string | undefined;
  lineToNextStop?: string | undefined;
  travelledLine?: string | undefined;
  list?: string | undefined;
  stop?: string | undefined;
  mark?:
    ((stop: Stop, arriving: TravelDirection | undefined) => string) | undefined;
  stopText?: string | undefined;
  stopLabel?: string | undefined;
  stopStatus?: string | undefined;
  position?: string | undefined;
  positionLabel?: string | undefined;
  announcement?: string | undefined;
};

export type StepperBehaviourProperties = StepperProgressOptions & {
  label?: string | undefined;
  positionName?: ((position: number, total: number) => string) | undefined;
  classNames?: StepperClassNames | undefined;
  doneMark?: ReactNode;
};

function englishPositionName(position: number, total: number) {
  return `Step ${String(position)} of ${String(total)}`;
}

export function StepperBehaviour({
  label = "Progress",
  positionName = englishPositionName,
  classNames = {},
  doneMark,
  ...options
}: StepperBehaviourProperties) {
  const { stops, positionStop, direction, hasMoved } =
    useStepperProgress(options);
  const stopCountStyle: StopCountStyle = { "--stop-count": stops.length };

  return (
    <div
      className={classNames.root}
      data-direction={direction}
      style={stopCountStyle}
    >
      <ol className={classNames.list} aria-label={label}>
        {stops.map((stop, index) => {
          const nextStop = stops[index + 1];
          const arriving =
            stop.state === "current" && hasMoved ? direction : undefined;

          return (
            <li
              key={stop.position}
              className={classNames.stop}
              data-state={stop.state}
              aria-current={stop.state === "current" ? "step" : undefined}
            >
              {nextStop && (
                <span className={classNames.lineToNextStop} aria-hidden="true">
                  <span
                    className={classNames.travelledLine}
                    data-travelled={nextStop.state === "ahead" ? undefined : ""}
                  />
                </span>
              )}
              <span
                className={classNames.mark?.(stop, arriving)}
                aria-hidden="true"
              >
                {stop.state === "done" ? doneMark : stop.position}
              </span>
              <span className={classNames.stopText}>
                <span className={classNames.stopLabel} title={stop.label}>
                  {stop.label}
                </span>
                <span className={classNames.stopStatus}>{stop.status}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {positionStop && (
        <p className={classNames.position} aria-hidden="true">
          <span className={classNames.positionLabel}>{positionStop.label}</span>
          <span>{positionName(positionStop.position, stops.length)}</span>
        </p>
      )}
      <p className={classNames.announcement} role="status">
        {hasMoved && positionStop
          ? `${positionStop.label}. ${positionName(positionStop.position, stops.length)}`
          : ""}
      </p>
    </div>
  );
}
