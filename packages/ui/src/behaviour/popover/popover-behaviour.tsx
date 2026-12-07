"use client";

import { Popover } from "@base-ui/react/popover";
import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useRef,
  useState,
} from "react";

export type PopoverClassNames = {
  positioner?: string | undefined;
  popup?: string | undefined;
  arrow?: string | undefined;
  title?: string | undefined;
  close?: string | undefined;
  description?: string | undefined;
  body?: string | undefined;
};

export type PopoverBehaviourProperties = {
  trigger: ReactElement;
  title?: ReactNode;
  label?: string | undefined;
  description?: ReactNode;
  children?: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  closeButton?: boolean | undefined;
  closeName?: string | undefined;
  closeMark?: ReactNode;
  arrow?: boolean | undefined;
  arrowReach?: number | undefined;
  width?: number | undefined;
  classNames?: PopoverClassNames | undefined;
};

const screenMargin = 16;

const gap = 12;

const gapWithoutArrow = 8;

function fitsFromACorner(trigger: Element, width: number, reach: number) {
  const box = trigger.getBoundingClientRect();
  const screenWidth = document.documentElement.clientWidth;

  const fits = (start: number) =>
    start >= screenMargin && start + width <= screenWidth - screenMargin;

  return fits(box.left + reach) || fits(box.right - reach - width);
}

export function PopoverBehaviour({
  trigger,
  title,
  label,
  description,
  children,
  open,
  defaultOpen,
  onOpenChange,
  closeButton = false,
  closeName = "Close",
  closeMark,
  arrow = false,
  arrowReach = 22,
  width = 300,
  classNames = {},
}: PopoverBehaviourProperties) {
  const reachFromEdge = (triggerWidth: number) =>
    arrow ? triggerWidth / 2 - arrowReach : 0;
  const triggerElement = useRef<HTMLButtonElement>(null);
  const [fillsWidth, setFillsWidth] = useState(false);
  const measure = (positioner: HTMLDivElement | null) => {
    if (positioner !== null && triggerElement.current !== null) {
      const trigger = triggerElement.current;

      setFillsWidth(
        !fitsFromACorner(
          trigger,
          width,
          reachFromEdge(trigger.getBoundingClientRect().width),
        ),
      );
    }
  };

  const size: CSSProperties & Record<"--popover-width", string> = {
    "--popover-width": `${String(width)}px`,
  };

  return (
    <Popover.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <Popover.Trigger ref={triggerElement} render={trigger} />
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={arrow ? gap : gapWithoutArrow}
          alignOffset={({ anchor }) => reachFromEdge(anchor.width)}
          collisionPadding={screenMargin}
          collisionAvoidance={{ side: "flip", align: "flip" }}
          ref={measure}
          className={classNames.positioner}
        >
          <Popover.Popup
            aria-label={title === undefined ? label : undefined}
            data-fills-width={fillsWidth ? "" : undefined}
            style={size}
            className={classNames.popup}
          >
            {arrow && (
              <Popover.Arrow
                data-popover-arrow=""
                className={classNames.arrow}
              />
            )}
            {title !== undefined && (
              <Popover.Title className={classNames.title}>
                {title}
              </Popover.Title>
            )}
            {closeButton && (
              <Popover.Close
                className={classNames.close}
                aria-label={closeName}
              >
                {closeMark}
              </Popover.Close>
            )}
            {description !== undefined && (
              <Popover.Description
                render={<div />}
                className={classNames.description}
              >
                {description}
              </Popover.Description>
            )}
            {children !== undefined && (
              <div className={classNames.body}>{children}</div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function PopoverClose({ render }: { render: ReactElement }) {
  return <Popover.Close render={render} />;
}
