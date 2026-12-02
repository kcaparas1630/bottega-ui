"use client";

import { Field as BaseField } from "@base-ui/react/field";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { FieldConditionContext } from "./field-context";

export type FieldBehaviourProperties = {
  label: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  disabled?: boolean | undefined;
  children: ReactNode;
  className?: string | undefined;
  labelClassName?: string | undefined;
  messageClassName?: string | undefined;
  errorClassName?: string | undefined;
  errorMark?: ReactNode;
  fixedMark?: ReactNode;
};

const fieldAttribute = "data-bottega-field";

function replayShake(root: HTMLElement) {
  root.removeAttribute("data-shaking");
  root.getBoundingClientRect();
  root.setAttribute("data-shaking", "");
}

function isFirstInvalidFieldOfItsForm(
  root: HTMLElement,
  form: HTMLFormElement,
) {
  return form.querySelector(`[${fieldAttribute}][data-invalid]`) === root;
}

function focusAndCentreControlOf(root: HTMLElement) {
  const control = root.querySelector<HTMLElement>("input, textarea, select");
  if (!control) {
    return;
  }

  control.focus({ preventScroll: true });
  control.scrollIntoView({ block: "center", behavior: "instant" });
}

function useAnswerToFailedSubmit(invalid: boolean) {
  const rootReference = useRef<HTMLDivElement>(null);
  const invalidReference = useRef(invalid);

  useLayoutEffect(() => {
    invalidReference.current = invalid;
  }, [invalid]);

  useEffect(() => {
    const root = rootReference.current;
    const form = root?.closest("form");
    if (!root || !form) {
      return;
    }

    let pendingFrame = 0;

    function answerOnceTheHostHasValidated() {
      pendingFrame = requestAnimationFrame(() => {
        if (!root || !form || !invalidReference.current) {
          return;
        }

        replayShake(root);
        if (isFirstInvalidFieldOfItsForm(root, form)) {
          focusAndCentreControlOf(root);
        }
      });
    }

    form.addEventListener("submit", answerOnceTheHostHasValidated);

    return () => {
      cancelAnimationFrame(pendingFrame);
      form.removeEventListener("submit", answerOnceTheHostHasValidated);
    };
  }, []);

  return rootReference;
}

function useFixedAfterInvalid(invalid: boolean) {
  const [fixed, setFixed] = useState(false);
  const [wasInvalid, setWasInvalid] = useState(invalid);

  if (invalid !== wasInvalid) {
    setWasInvalid(invalid);
    setFixed(!invalid);
  }

  return fixed;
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
  errorClassName,
  errorMark,
  fixedMark,
}: FieldBehaviourProperties) {
  const invalid = error !== undefined && error !== null && error !== false;
  const rootReference = useAnswerToFailedSubmit(invalid);
  const fixed = useFixedAfterInvalid(invalid);
  const hasHelp =
    help !== undefined && help !== null && help !== false && help !== "";
  const errorRowClassName = errorClassName ?? messageClassName;

  return (
    <FieldConditionContext value={{ invalid, disabled }}>
      <BaseField.Root
        ref={rootReference}
        className={className}
        invalid={invalid}
        disabled={disabled}
        {...{ [fieldAttribute]: "" }}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-fixed={fixed ? "" : undefined}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) {
            event.currentTarget.removeAttribute("data-shaking");
          }
        }}
      >
        <BaseField.Label className={labelClassName}>{label}</BaseField.Label>
        {children}
        {hasHelp && (
          <BaseField.Description className={messageClassName}>
            {fixed && fixedMark}
            {help}
          </BaseField.Description>
        )}
        {invalid && (
          <BaseField.Error className={errorRowClassName} match>
            {errorMark}
            {error}
          </BaseField.Error>
        )}
        {!invalid && hasHelp && (
          <span className={errorRowClassName} aria-hidden="true" />
        )}
        {!invalid && !hasHelp && (
          <BaseField.Description className={messageClassName}>
            {fixed && fixedMark}
          </BaseField.Description>
        )}
      </BaseField.Root>
    </FieldConditionContext>
  );
}
