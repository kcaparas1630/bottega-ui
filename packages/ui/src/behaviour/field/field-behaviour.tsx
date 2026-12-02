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
  helpClassName?: string | undefined;
  errorClassName?: string | undefined;
  errorMark?: ReactNode;
  doneMark?: ReactNode;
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

function useAnswerToSubmit(invalid: boolean) {
  const rootReference = useRef<HTMLDivElement>(null);
  const invalidReference = useRef(invalid);
  const hadErrorSinceLastSubmit = useRef(invalid);
  const [corrected, setCorrected] = useState(false);
  const [wasInvalid, setWasInvalid] = useState(invalid);
  const [submitted, setSubmitted] = useState(false);

  if (invalid !== wasInvalid) {
    setWasInvalid(invalid);
    if (invalid) {
      setCorrected(false);
    }
  }

  useLayoutEffect(() => {
    invalidReference.current = invalid;
    if (invalid) {
      hadErrorSinceLastSubmit.current = true;
    }
  }, [invalid]);

  useEffect(() => {
    const root = rootReference.current;
    const form = root?.closest("form");
    if (!root || !form) {
      return;
    }

    let pendingFrame = 0;

    function answerOnceTheHostHasValidated() {
      setSubmitted(true);
      pendingFrame = requestAnimationFrame(() => {
        if (!root || !form) {
          return;
        }

        if (!invalidReference.current) {
          if (hadErrorSinceLastSubmit.current) {
            setCorrected(true);
          }

          hadErrorSinceLastSubmit.current = false;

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

  return { rootReference, corrected, submitted };
}

export function FieldBehaviour({
  label,
  help,
  error,
  disabled = false,
  children,
  className,
  labelClassName,
  helpClassName,
  errorClassName,
  errorMark,
  doneMark,
}: FieldBehaviourProperties) {
  const invalid = error !== undefined && error !== null && error !== false;
  const { rootReference, corrected, submitted } = useAnswerToSubmit(invalid);
  const hasHelp =
    help !== undefined && help !== null && help !== false && help !== "";
  const errorRowClassName = errorClassName ?? helpClassName;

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
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) {
            event.currentTarget.removeAttribute("data-shaking");
          }
        }}
      >
        <BaseField.Label className={labelClassName}>{label}</BaseField.Label>
        {children}
        {hasHelp && (
          <BaseField.Description className={helpClassName}>
            {corrected && doneMark}
            {help}
          </BaseField.Description>
        )}
        {invalid && (
          <BaseField.Error className={errorRowClassName} match>
            {errorMark}
            {error}
          </BaseField.Error>
        )}
        {submitted && !invalid && hasHelp && (
          <span className={errorRowClassName} aria-hidden="true" />
        )}
        {submitted && !invalid && !hasHelp && (
          <BaseField.Description className={helpClassName}>
            {corrected && doneMark}
          </BaseField.Description>
        )}
      </BaseField.Root>
    </FieldConditionContext>
  );
}
