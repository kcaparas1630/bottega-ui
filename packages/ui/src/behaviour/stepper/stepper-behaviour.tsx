"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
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
  stopButton?: string | undefined;
};

export type StepperBehaviourProperties = StepperProgressOptions & {
  label?: string | undefined;
  positionName?: ((position: number, total: number) => string) | undefined;
  completeName?: ((total: number) => string) | undefined;
  positionText?: "step and position" | "position only" | undefined;
  announcementName?:
    ((label: string, position: number, total: number) => string) | undefined;
  classNames?: StepperClassNames | undefined;
  onReturn?: ((index: number) => void) | undefined;
  returnName?: ((label: string, status: string) => string) | undefined;
  doneMark?: ReactNode;
};

const outOfSight: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
  border: 0,
};

function englishAnnouncementName(
  label: string,
  position: number,
  total: number,
) {
  return `${label}, step ${String(position)} of ${String(total)}`;
}

function englishReturnName(label: string, status: string) {
  return `${label}, ${status}, return to this step`;
}

function englishCompleteName(total: number) {
  return `All ${String(total)} steps done`;
}

function englishPositionName(position: number, total: number) {
  return `Step ${String(position)} of ${String(total)}`;
}

function StopContent({
  canReturn,
  buttonClassName,
  name,
  onPress,
  children,
}: {
  canReturn: boolean;
  buttonClassName: string | undefined;
  name: string;
  onPress: () => void;
  children: ReactNode;
}) {
  if (!canReturn) {
    return children;
  }

  return (
    <button
      type="button"
      className={buttonClassName}
      aria-label={name}
      onClick={onPress}
    >
      {children}
    </button>
  );
}

export function StepperBehaviour({
  label = "Progress",
  positionName = englishPositionName,
  announcementName = englishAnnouncementName,
  completeName = englishCompleteName,
  positionText = "step and position",
  classNames = {},
  doneMark,
  onReturn,
  returnName = englishReturnName,
  ...options
}: StepperBehaviourProperties) {
  const { stops, positionStop, direction, hasMoved, complete } =
    useStepperProgress(options);
  const stopCountStyle: StopCountStyle = { "--stop-count": stops.length };
  const listReference = useRef<HTMLOListElement>(null);
  const canReturn = onReturn !== undefined && !complete;

  function returnTo(index: number) {
    onReturn?.(index);
    requestAnimationFrame(() => {
      const list = listReference.current;
      if (list && !list.contains(document.activeElement)) {
        list.focus();
      }
    });
  }

  function describeTheMove() {
    if (!hasMoved) {
      return "";
    }

    if (complete) {
      return completeName(stops.length);
    }

    return positionStop
      ? announcementName(
          positionStop.label,
          positionStop.position,
          stops.length,
        )
      : "";
  }

  return (
    <div
      className={classNames.root}
      data-direction={direction}
      style={stopCountStyle}
    >
      <ol
        ref={listReference}
        className={classNames.list}
        aria-label={label}
        tabIndex={-1}
      >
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
                    data-travelled={
                      complete || index < options.current ? "" : undefined
                    }
                  />
                </span>
              )}
              <StopContent
                canReturn={canReturn && stop.state === "done"}
                buttonClassName={classNames.stopButton}
                name={returnName(stop.label, stop.status)}
                onPress={() => {
                  returnTo(index);
                }}
              >
                <>
                  <span
                    className={classNames.mark?.(stop, arriving)}
                    aria-hidden="true"
                  >
                    {stop.state === "done" ? doneMark : stop.position}
                  </span>
                  <span className={classNames.stopText}>
                    <span className={classNames.stopLabel} title={stop.label}>
                      {stop.label}
                    </span>{" "}
                    <span className={classNames.stopStatus}>{stop.status}</span>
                  </span>
                </>
              </StopContent>
            </li>
          );
        })}
      </ol>
      {(complete || positionStop) && (
        <p className={classNames.position} aria-hidden="true">
          {complete && (
            <span className={classNames.positionLabel}>
              {completeName(stops.length)}
            </span>
          )}
          {!complete &&
            positionStop &&
            positionText === "step and position" && (
              <span className={classNames.positionLabel}>
                {positionStop.label}
              </span>
            )}
          {!complete && positionStop && (
            <span>{positionName(positionStop.position, stops.length)}</span>
          )}
        </p>
      )}
      <p className={classNames.announcement} style={outOfSight} role="status">
        {describeTheMove()}
      </p>
    </div>
  );
}
