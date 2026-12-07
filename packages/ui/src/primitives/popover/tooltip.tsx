"use client";

import { PopoverBehaviour, type PopoverClassNames } from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import type { ReactNode } from "react";
import { CloseMark } from "./close-mark";
import * as look from "./popover-look";

export type TooltipClassNames = Omit<PopoverClassNames, "body"> & {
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
  "relative inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-ink-edge bg-panel-white align-[-5px] font-house text-sm leading-none font-extrabold text-sign-ink ms-2 transition-colors duration-(--motion-quick) ease-(--ease-settle) hover:bg-stone-ground focus-visible:focus-ring data-popup-open:bg-ink-edge data-popup-open:text-panel-white motion-reduce:transition-none";

const wideTarget = "after:absolute after:-inset-3 after:content-['']";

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
      closeButton
      arrow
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
        positioner: mergeClasses(look.positioner, classNames.positioner),
        popup: mergeClasses(
          look.popup,
          look.roomForClose,
          className,
          classNames.popup,
        ),
        arrow: mergeClasses(look.arrow, classNames.arrow),
        title: mergeClasses(look.title, classNames.title),
        close: mergeClasses(look.close, classNames.close),
        description: mergeClasses(look.description, classNames.description),
      }}
      description={children}
    />
  );
}
