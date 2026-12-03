"use client";

import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { useId, type ReactNode } from "react";
import {
  CheckboxGroupConditionContext,
  isShown,
} from "./checkbox-group-context";

export type CheckboxGroupClassNames = {
  root?: string | undefined;
  legend?: string | undefined;
  help?: string | undefined;
  error?: string | undefined;
};

export type CheckboxGroupBehaviourProperties = {
  legend: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  allValues?: string[] | undefined;
  disabled?: boolean | undefined;
  children: ReactNode;
  classNames?: CheckboxGroupClassNames | undefined;
  errorMark?: ReactNode;
};

export function CheckboxGroupBehaviour({
  legend,
  help,
  error,
  value,
  defaultValue,
  onValueChange,
  allValues,
  disabled = false,
  children,
  classNames = {},
  errorMark,
}: CheckboxGroupBehaviourProperties) {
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
      data-invalid={invalid ? "" : undefined}
      render={
        <BaseCheckboxGroup
          value={value}
          defaultValue={defaultValue}
          onValueChange={(chosen) => {
            onValueChange?.(chosen);
          }}
          allValues={allValues}
          disabled={disabled}
        />
      }
    >
      <BaseFieldset.Legend className={classNames.legend}>
        {legend}
      </BaseFieldset.Legend>
      <CheckboxGroupConditionContext value={{ invalid, disabled }}>
        {children}
      </CheckboxGroupConditionContext>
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
