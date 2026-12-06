"use client";

import { PopoverBehaviour, type PopoverClassNames } from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import type { ReactNode } from "react";

export type TooltipClassNames = PopoverClassNames & {
  trigger?: string | undefined;
};

export type TooltipProperties = {
  title: string;
  children: ReactNode;
  inline?: boolean | undefined;
  triggerName?: string | undefined;
  closeName?: string | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  className?: string | undefined;
  classNames?: TooltipClassNames | undefined;
};

const trigger =
  "relative inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-sign-ink bg-panel-white align-[-5px] font-house text-sm leading-none font-extrabold text-sign-ink ms-2 transition-colors duration-(--motion-quick) ease-(--ease-settle) hover:bg-stone-ground focus-visible:focus-ring data-popup-open:bg-sign-ink data-popup-open:text-panel-white motion-reduce:transition-none";

const wideTarget = "after:absolute after:-inset-3 after:content-['']";

const positioner = "z-50";

const popup =
  "relative w-[min(var(--popover-width),calc(100vw-32px))] data-fills-width:w-[calc(100vw-32px)] rounded-panel border-2 border-sign-ink bg-panel-white p-4 pe-12 font-house text-sign-ink outline-none transition-opacity duration-(--motion-quick) ease-(--ease-settle) data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none";

const arrow =
  "-ml-0.5 size-4 rotate-45 border-2 border-sign-ink bg-panel-white data-[side=bottom]:-top-[9px] data-[side=bottom]:border-r-0 data-[side=bottom]:border-b-0 data-[side=top]:-bottom-[9px] data-[side=top]:border-l-0 data-[side=top]:border-t-0";

const title = "block text-[17px] leading-snug font-extrabold";

const close =
  "absolute end-2 top-2 grid size-9 cursor-pointer place-items-center rounded-control text-sign-ink hover:bg-stone-ground focus-visible:focus-ring";

const description = "mt-1 text-[15px] leading-normal text-timetable-grey";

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

export function Tooltip({
  title: heading,
  children,
  inline = false,
  triggerName = `About ${heading}`,
  className,
  classNames = {},
  ...properties
}: TooltipProperties) {
  return (
    <PopoverBehaviour
      {...properties}
      title={heading}
      closeMark={<CloseMark />}
      trigger={
        <button
          type="button"
          aria-label={triggerName}
          className={mergeClasses(
            trigger,
            inline ? undefined : wideTarget,
            classNames.trigger,
          )}
        >
          <span aria-hidden="true">?</span>
        </button>
      }
      classNames={{
        positioner: mergeClasses(positioner, classNames.positioner),
        popup: mergeClasses(popup, className, classNames.popup),
        arrow: mergeClasses(arrow, classNames.arrow),
        title: mergeClasses(title, classNames.title),
        close: mergeClasses(close, classNames.close),
        description: mergeClasses(description, classNames.description),
      }}
    >
      {children}
    </PopoverBehaviour>
  );
}
