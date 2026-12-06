"use client";

import { Popover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";

export type PopoverClassNames = {
  positioner?: string | undefined;
  popup?: string | undefined;
  arrow?: string | undefined;
  title?: string | undefined;
  close?: string | undefined;
  description?: string | undefined;
};

export type PopoverBehaviourProperties = {
  trigger: ReactElement;
  title?: ReactNode;
  label?: string | undefined;
  children?: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  closeName?: string | undefined;
  closeMark?: ReactNode;
  arrowReach?: number | undefined;
  classNames?: PopoverClassNames | undefined;
};

const screenMargin = 16;

const gap = 12;

export function PopoverBehaviour({
  trigger,
  title,
  label,
  children,
  open,
  defaultOpen,
  onOpenChange,
  closeName = "Close",
  closeMark,
  arrowReach = 22,
  classNames = {},
}: PopoverBehaviourProperties) {
  return (
    <Popover.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <Popover.Trigger render={trigger} />
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={gap}
          alignOffset={({ anchor }) => anchor.width / 2 - arrowReach}
          collisionPadding={screenMargin}
          collisionAvoidance={{ side: "flip", align: "flip" }}
          className={classNames.positioner}
        >
          <Popover.Popup aria-label={label} className={classNames.popup}>
            <Popover.Arrow data-tooltip-arrow="" className={classNames.arrow} />
            {title !== undefined && (
              <Popover.Title className={classNames.title}>
                {title}
              </Popover.Title>
            )}
            <Popover.Close className={classNames.close} aria-label={closeName}>
              {closeMark}
            </Popover.Close>
            <Popover.Description
              render={<div />}
              className={classNames.description}
            >
              {children}
            </Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
