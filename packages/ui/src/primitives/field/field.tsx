import {
  FieldBehaviour,
  type FieldBehaviourProperties,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";

export type FieldProperties = Omit<
  FieldBehaviourProperties,
  "labelClassName" | "messageClassName" | "errorMark"
>;

const root = "group/field grid content-start gap-2 font-house text-sign-ink";

const label = "text-[15px] leading-tight font-bold";

const message =
  "flex min-h-5 items-start gap-1.5 text-sm leading-5 font-medium text-timetable-grey transition-opacity duration-(--motion-quick) ease-out group-data-invalid/field:font-bold group-data-invalid/field:text-signal-red data-starting-style:opacity-0 motion-reduce:transition-none";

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

export function Field({ className, ...properties }: FieldProperties) {
  return (
    <FieldBehaviour
      {...properties}
      className={mergeClasses(root, className)}
      labelClassName={label}
      messageClassName={message}
      errorMark={<ErrorMark />}
    />
  );
}
