"use client";

import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useId, type ReactNode } from "react";
import { isShown, RadioGroupConditionContext } from "./radio-group-context";

export type RadioGroupClassNames = {
  root?: string | undefined;
  legend?: string | undefined;
  help?: string | undefined;
  error?: string | undefined;
};

export type RadioGroupBehaviourProperties = {
  legend: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  name?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  children: ReactNode;
  classNames?: RadioGroupClassNames | undefined;
  errorMark?: ReactNode;
};

export function RadioGroupBehaviour({
  legend,
  help,
  error,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  disabled = false,
  children,
  classNames = {},
  errorMark,
}: RadioGroupBehaviourProperties) {
  const helpId = useId();
  const errorId = useId();
  const invalid = isShown(error);
  const describedBy = [isShown(help) ? helpId : "", invalid ? errorId : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <BaseFieldset.Root
      className={classNames.root}
      disabled={disabled}
      aria-describedby={describedBy === "" ? undefined : describedBy}
      aria-invalid={invalid ? true : undefined}
      render={
        <BaseRadioGroup<string>
          value={value}
          defaultValue={defaultValue}
          onValueChange={(chosen) => {
            onValueChange?.(chosen);
          }}
          name={name}
          required={required}
          disabled={disabled}
        />
      }
    >
      <BaseFieldset.Legend className={classNames.legend}>
        {legend}
      </BaseFieldset.Legend>
      <RadioGroupConditionContext value={{ invalid, disabled }}>
        {children}
      </RadioGroupConditionContext>
      {isShown(help) && (
        <p id={helpId} className={classNames.help}>
          {help}
        </p>
      )}
      {invalid && (
        <p id={errorId} className={classNames.error}>
          {errorMark}
          {error}
        </p>
      )}
    </BaseFieldset.Root>
  );
}
