"use client";

import { Dialog } from "@base-ui/react/dialog";
import { type ReactElement, type ReactNode, useRef } from "react";

export type DialogClassNames = {
  backdrop?: string | undefined;
  viewport?: string | undefined;
  popup?: string | undefined;
  header?: string | undefined;
  title?: string | undefined;
  close?: string | undefined;
  description?: string | undefined;
  body?: string | undefined;
  actions?: string | undefined;
};

export type DialogBehaviourProperties = {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  closeName?: string | undefined;
  closeMark?: ReactNode;
  classNames?: DialogClassNames | undefined;
};

const focusable =
  "input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";

export function DialogBehaviour({
  trigger,
  title,
  description,
  children,
  actions,
  open,
  defaultOpen,
  onOpenChange,
  closeName = "Close",
  closeMark,
  classNames = {},
}: DialogBehaviourProperties) {
  const body = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  return (
    <Dialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <Dialog.Trigger render={trigger} />
      <Dialog.Portal>
        <Dialog.Backdrop data-dialog-dim="" className={classNames.backdrop} />
        <Dialog.Viewport className={classNames.viewport}>
          <Dialog.Popup
            className={classNames.popup}
            initialFocus={() =>
              body.current?.querySelector<HTMLElement>(focusable) ??
              closeButton.current
            }
          >
            <div className={classNames.header}>
              <Dialog.Title className={classNames.title}>{title}</Dialog.Title>
              <Dialog.Close
                ref={closeButton}
                className={classNames.close}
                aria-label={closeName}
              >
                {closeMark}
              </Dialog.Close>
            </div>
            {description !== undefined && (
              <Dialog.Description className={classNames.description}>
                {description}
              </Dialog.Description>
            )}
            <div ref={body} className={classNames.body}>
              {children}
            </div>
            {actions !== undefined && (
              <div className={classNames.actions}>{actions}</div>
            )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function DialogClose({ render }: { render: ReactElement }) {
  return <Dialog.Close render={render} />;
}
