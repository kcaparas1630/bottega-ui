"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { useEffect, useRef, type ReactNode } from "react";

export type FieldBehaviourProperties = {
  label: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  disabled?: boolean | undefined;
  children: ReactNode;
  className?: string | undefined;
  labelClassName?: string | undefined;
  messageClassName?: string | undefined;
  errorMark?: ReactNode;
};

function replayShake(root: HTMLElement) {
  root.removeAttribute("data-shaking");
  root.getBoundingClientRect();
  root.setAttribute("data-shaking", "");
}

function useShakeOnFailedSubmit(invalid: boolean) {
  const rootReference = useRef<HTMLDivElement>(null);
  const invalidReference = useRef(invalid);

  useEffect(() => {
    const root = rootReference.current;
    const becameInvalid = invalid && !invalidReference.current;
    invalidReference.current = invalid;
    if (root && becameInvalid) {
      replayShake(root);
    }
  }, [invalid]);

  useEffect(() => {
    const root = rootReference.current;
    const form = root?.closest("form");
    if (!root || !form) {
      return;
    }

    function shakeIfStillInvalid() {
      if (root && invalidReference.current) {
        replayShake(root);
      }
    }

    form.addEventListener("submit", shakeIfStillInvalid);

    return () => {
      form.removeEventListener("submit", shakeIfStillInvalid);
    };
  }, []);

  return rootReference;
}

export function FieldBehaviour({
  label,
  help,
  error,
  disabled = false,
  children,
  className,
  labelClassName,
  messageClassName,
  errorMark,
}: FieldBehaviourProperties) {
  const invalid = error !== undefined && error !== null && error !== false;
  const rootReference = useShakeOnFailedSubmit(invalid);

  return (
    <BaseField.Root
      ref={rootReference}
      className={className}
      invalid={invalid}
      disabled={disabled}
      onAnimationEnd={(event) => {
        if (event.animationName === "field-shake") {
          event.currentTarget.removeAttribute("data-shaking");
        }
      }}
    >
      <BaseField.Label className={labelClassName}>{label}</BaseField.Label>
      {children}
      {invalid ? (
        <BaseField.Error className={messageClassName} match>
          {errorMark}
          {error}
        </BaseField.Error>
      ) : (
        <BaseField.Description className={messageClassName}>
          {help}
        </BaseField.Description>
      )}
    </BaseField.Root>
  );
}
