"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { type ReactElement, type ReactNode, useRef } from "react";

export type ConfirmClassNames = {
  backdrop?: string | undefined;
  viewport?: string | undefined;
  popup?: string | undefined;
  title?: string | undefined;
  description?: string | undefined;
  actions?: string | undefined;
};

export type ConfirmBehaviourProperties = {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  cancel: ReactElement;
  confirm: ReactElement;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  classNames?: ConfirmClassNames | undefined;
};

export function ConfirmBehaviour({
  trigger,
  title,
  description,
  cancel,
  confirm,
  open,
  defaultOpen,
  onOpenChange,
  classNames = {},
}: ConfirmBehaviourProperties) {
  const cancelButton = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <AlertDialog.Trigger render={trigger} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop
          data-dialog-dim=""
          className={classNames.backdrop}
        />
        <AlertDialog.Viewport className={classNames.viewport}>
          <AlertDialog.Popup
            className={classNames.popup}
            initialFocus={cancelButton}
          >
            <AlertDialog.Title className={classNames.title}>
              {title}
            </AlertDialog.Title>
            {description !== undefined && (
              <AlertDialog.Description className={classNames.description}>
                {description}
              </AlertDialog.Description>
            )}
            <div className={classNames.actions}>
              <AlertDialog.Close ref={cancelButton} render={cancel} />
              <AlertDialog.Close render={confirm} />
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
