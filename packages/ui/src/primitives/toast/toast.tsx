"use client";

import {
  ToastProviderBehaviour,
  type ToastClassNames,
  type ToastProviderBehaviourProperties,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type ToastProviderProperties = Omit<
  ToastProviderBehaviourProperties,
  "closeMark" | "typeMarks"
> & {
  classNames?: ToastClassNames | undefined;
};

const viewport =
  "fixed inset-x-3 bottom-3 z-50 flex flex-col-reverse items-center gap-2.5 outline-none min-[40rem]:start-auto min-[40rem]:end-6 min-[40rem]:w-90 min-[40rem]:bottom-6 min-[40rem]:items-end";

const toast =
  "relative flex w-full max-w-90 items-start gap-3 overflow-hidden rounded-panel border-2 border-sign-ink bg-panel-white py-3.5 ps-4 pe-2 font-house text-sign-ink transition-[opacity,translate] duration-(--motion-quick) ease-(--ease-settle) data-limited:hidden data-starting-style:translate-y-(--motion-rise) data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-opacity data-[type=error]:ps-9 data-[type=success]:ps-9 data-[type=warning]:ps-9";

const mark =
  "absolute start-0 top-0 grid size-10 [clip-path:polygon(0_0,100%_0,0_100%)] rtl:[clip-path:polygon(0_0,100%_0,100%_100%)] content-start justify-items-start px-1.5 py-1 text-base leading-none font-black in-data-[type=error]:bg-signal-red in-data-[type=error]:text-panel-white in-data-[type=success]:bg-line-green in-data-[type=success]:text-panel-white in-data-[type=warning]:bg-line-yellow in-data-[type=warning]:text-sign-ink";

const content = "grid min-w-0 flex-1 gap-0.5";

const title = "text-base leading-snug font-extrabold";

const typeName = "sr-only";

const description = "text-[15px] leading-normal text-timetable-grey";

const action =
  "mt-1.5 justify-self-start cursor-pointer rounded-control text-[15px] font-extrabold underline underline-offset-3 focus-visible:focus-ring";

const close =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-control text-sign-ink hover:bg-stone-ground focus-visible:focus-ring";

function CloseMark() {
  return (
    <svg className="size-4" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M3 3l12 12M15 3 3 15"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

function SuccessMark() {
  return (
    <svg
      className="size-3.5"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 7.5 5.5 10.5 11.5 3.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AttentionMark() {
  return (
    <svg
      className="size-3.5"
      viewBox="0 0 14 14"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="5.6" y="1.5" width="2.8" height="7.5" rx="1" />
      <circle cx="7" cy="11.6" r="1.5" />
    </svg>
  );
}

function ErrorMark() {
  return (
    <svg
      className="size-3.5"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 3l8 8M11 3l-8 8"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const typeMarks = {
  success: <SuccessMark />,
  warning: <AttentionMark />,
  error: <ErrorMark />,
};

export function ToastProvider({
  classNames = {},
  ...properties
}: ToastProviderProperties) {
  return (
    <ToastProviderBehaviour
      {...properties}
      closeMark={<CloseMark />}
      typeMarks={typeMarks}
      classNames={{
        viewport: mergeClasses(viewport, classNames.viewport),
        toast: mergeClasses(toast, classNames.toast),
        mark: mergeClasses(mark, classNames.mark),
        content: mergeClasses(content, classNames.content),
        title: mergeClasses(title, classNames.title),
        typeName: mergeClasses(typeName, classNames.typeName),
        description: mergeClasses(description, classNames.description),
        action: mergeClasses(action, classNames.action),
        close: mergeClasses(close, classNames.close),
      }}
    />
  );
}
