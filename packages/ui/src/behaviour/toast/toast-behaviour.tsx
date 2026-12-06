"use client";

import { Toast } from "@base-ui/react/toast";
import { createContext, type ReactNode, useContext } from "react";

export type ToastType = "success" | "warning" | "error";

export type ToastAction = {
  label: string;
  onClick: () => void;
};

export type ToastOptions = {
  title: string;
  description?: string | undefined;
  type?: ToastType | undefined;
  action?: ToastAction | undefined;
};

export type ToastTypeNames = Record<ToastType, string>;

export type ToastClassNames = {
  viewport?: string | undefined;
  toast?: string | undefined;
  mark?: string | undefined;
  content?: string | undefined;
  title?: string | undefined;
  typeName?: string | undefined;
  description?: string | undefined;
  action?: string | undefined;
  close?: string | undefined;
};

export type ToastProviderBehaviourProperties = {
  children: ReactNode;
  typeNames?: ToastTypeNames | undefined;
  regionName?: string | undefined;
  closeName?: string | undefined;
  closeMark?: ReactNode;
  typeMarks?: Record<ToastType, ReactNode> | undefined;
  classNames?: ToastClassNames | undefined;
};

const plainTimeout = 5000;

const actionTimeout = 10000;

const visibleLimit = 3;

const defaultTypeNames: ToastTypeNames = {
  success: "Success",
  warning: "Warning",
  error: "Error",
};

type Provided = {
  typeNames: ToastTypeNames;
  typeNameClass: string | undefined;
};

const Provided = createContext<Provided | undefined>(undefined);

function isToastType(type: string | undefined): type is ToastType {
  return type === "success" || type === "warning" || type === "error";
}

function Toasts({
  regionName,
  closeName,
  closeMark,
  typeMarks,
  classNames,
}: {
  regionName: string;
  closeName: string;
  closeMark: ReactNode;
  typeMarks: Record<ToastType, ReactNode> | undefined;
  classNames: ToastClassNames;
}) {
  const { toasts } = Toast.useToastManager();

  return (
    <Toast.Portal>
      <Toast.Viewport className={classNames.viewport} aria-label={regionName}>
        {toasts.map((toast) => {
          const type = isToastType(toast.type) ? toast.type : undefined;

          return (
            <Toast.Root
              key={toast.id}
              toast={toast}
              data-toast=""
              className={classNames.toast}
            >
              {type !== undefined && (
                <span aria-hidden="true" className={classNames.mark}>
                  {typeMarks?.[type]}
                </span>
              )}
              <Toast.Content className={classNames.content}>
                <Toast.Title className={classNames.title}>
                  {toast.title}
                </Toast.Title>
                {toast.description !== undefined && (
                  <Toast.Description className={classNames.description}>
                    {toast.description}
                  </Toast.Description>
                )}
                {toast.actionProps !== undefined && (
                  <Toast.Action className={classNames.action} />
                )}
              </Toast.Content>
              <Toast.Close className={classNames.close} aria-label={closeName}>
                {closeMark}
              </Toast.Close>
            </Toast.Root>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

export function ToastProviderBehaviour({
  children,
  typeNames = defaultTypeNames,
  regionName = "Notifications",
  closeName = "Close",
  closeMark,
  typeMarks,
  classNames = {},
}: ToastProviderBehaviourProperties) {
  return (
    <Toast.Provider timeout={plainTimeout} limit={visibleLimit}>
      <Provided.Provider
        value={{ typeNames, typeNameClass: classNames.typeName }}
      >
        {children}
        <Toasts
          regionName={regionName}
          closeName={closeName}
          closeMark={closeMark}
          typeMarks={typeMarks}
          classNames={classNames}
        />
      </Provided.Provider>
    </Toast.Provider>
  );
}

function timeoutFor({ type, action }: ToastOptions) {
  if (type === "error") {
    return 0;
  }

  return action === undefined ? plainTimeout : actionTimeout;
}

export function useToast() {
  const provided = useContext(Provided);

  if (provided === undefined) {
    throw new Error("useToast needs a ToastProvider above it.");
  }

  const manager = Toast.useToastManager();

  return {
    add: (options: ToastOptions) => {
      const { action } = options;
      let id = "";

      id = manager.add({
        title:
          options.type === undefined ? (
            options.title
          ) : (
            <>
              <span className={provided.typeNameClass}>
                {`${provided.typeNames[options.type]}: `}
              </span>
              {options.title}
            </>
          ),
        description: options.description,
        type: options.type,
        timeout: timeoutFor(options),
        priority: options.type === "error" ? "high" : "low",
        actionProps:
          action === undefined
            ? undefined
            : {
                children: action.label,
                onClick: () => {
                  action.onClick();
                  manager.close(id);
                },
              },
      });

      return id;
    },
  };
}
