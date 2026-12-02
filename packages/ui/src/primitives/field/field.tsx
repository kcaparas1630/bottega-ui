import {
  FieldBehaviour,
  type FieldBehaviourProperties,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";

export type FieldProperties = Omit<
  FieldBehaviourProperties,
  "errorMark" | "fixedMark"
>;

const root =
  "group/field grid content-start gap-2 pb-(--field-stack-space) font-house text-sign-ink";

const label = "text-[15px] leading-tight font-bold";

const message =
  "flex min-h-5 items-start gap-1.5 text-sm leading-5 font-medium text-timetable-grey";

const errorMessage =
  "flex min-h-5 items-start gap-1.5 text-sm leading-5 font-bold text-signal-red transition-opacity duration-(--motion-quick) ease-(--ease-settle) data-starting-style:opacity-0 motion-reduce:transition-none";

function ErrorMark() {
  return (
    <svg
      className="mt-[3px] size-3.5 shrink-0"
      viewBox="0 0 14 14"
      aria-hidden="true"
    >
      <path d="M7 1 13.5 12.5h-13z" fill="currentColor" />
      <path
        d="M7 5.2v3.4M7 10v.4"
        stroke="var(--color-panel-white)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FixedMark() {
  return (
    <svg
      data-fixed-mark=""
      className="mt-[3px] size-3.5 shrink-0 text-sign-ink motion-safe:animate-stop-arrive"
      viewBox="8 8 30 30"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 23l6 6 11-12"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Field({
  className,
  labelClassName,
  messageClassName,
  errorClassName,
  ...properties
}: FieldProperties) {
  return (
    <FieldBehaviour
      {...properties}
      className={mergeClasses(root, className)}
      labelClassName={mergeClasses(label, labelClassName)}
      messageClassName={mergeClasses(message, messageClassName)}
      errorClassName={mergeClasses(errorMessage, errorClassName)}
      errorMark={<ErrorMark />}
      fixedMark={<FixedMark />}
    />
  );
}
