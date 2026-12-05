"use client";

import { Drawer } from "@base-ui/react/drawer";
import {
  type ReactElement,
  type ReactNode,
  useRef,
  useSyncExternalStore,
} from "react";

export type SheetSide = "start" | "end";

export type SheetClassNames = {
  backdrop?: string | undefined;
  viewport?: string | undefined;
  popup?: string | undefined;
  grip?: string | undefined;
  header?: string | undefined;
  title?: string | undefined;
  close?: string | undefined;
  body?: string | undefined;
};

export type SheetBehaviourProperties = {
  trigger: ReactElement;
  title: ReactNode;
  children?: ReactNode;
  side?: SheetSide | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  closeName?: string | undefined;
  closeMark?: ReactNode;
  classNames?: SheetClassNames | undefined;
};

const wideScreen = "(min-width: 40rem)";

function watchScreenWidth(onChange: () => void) {
  const query = window.matchMedia(wideScreen);

  query.addEventListener("change", onChange);

  return () => {
    query.removeEventListener("change", onChange);
  };
}

function useRightToLeft() {
  return useSyncExternalStore(
    () => () => undefined,
    () => getComputedStyle(document.documentElement).direction === "rtl",
    () => false,
  );
}

function useWideScreen() {
  return useSyncExternalStore(
    watchScreenWidth,
    () => window.matchMedia(wideScreen).matches,
    () => false,
  );
}

export function SheetBehaviour({
  trigger,
  title,
  children,
  side = "start",
  open,
  defaultOpen,
  onOpenChange,
  closeName = "Close",
  closeMark,
  classNames = {},
}: SheetBehaviourProperties) {
  const wide = useWideScreen();
  const closeButton = useRef<HTMLButtonElement>(null);
  const rightToLeft = useRightToLeft();
  const startEdge = rightToLeft ? "right" : "left";
  const endEdge = rightToLeft ? "left" : "right";
  const swipeAway = side === "end" ? endEdge : startEdge;

  return (
    <Drawer.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(isOpen) => {
        onOpenChange?.(isOpen);
      }}
      swipeDirection={wide ? swipeAway : "down"}
    >
      <Drawer.Trigger render={trigger} />
      <Drawer.Portal>
        <Drawer.Backdrop
          data-sheet-dim=""
          className={`[--sheet-swipe-progress:var(--drawer-swipe-progress,0)] ${classNames.backdrop ?? ""}`}
        />
        <Drawer.Viewport className={classNames.viewport}>
          <Drawer.Popup
            className={`[--sheet-swipe-x:var(--drawer-swipe-movement-x,0px)] [--sheet-swipe-y:var(--drawer-swipe-movement-y,0px)] ${classNames.popup ?? ""}`}
            data-side={side}
            initialFocus={closeButton}
          >
            <span
              data-sheet-grip=""
              className={classNames.grip}
              aria-hidden="true"
            />
            <Drawer.Content>
              <div className={classNames.header}>
                <Drawer.Title className={classNames.title}>
                  {title}
                </Drawer.Title>
                <Drawer.Close
                  ref={closeButton}
                  className={classNames.close}
                  aria-label={closeName}
                >
                  {closeMark}
                </Drawer.Close>
              </div>
              <div className={classNames.body}>{children}</div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
