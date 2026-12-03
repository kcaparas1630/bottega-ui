"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Field as BaseField } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { isShown, useCheckboxGroupCondition } from "./checkbox-group-context";

export type CheckboxClassNames = {
  root?: string | undefined;
  label?: string | undefined;
  box?: string | undefined;
  mark?: string | undefined;
  labelText?: string | undefined;
  help?: string | undefined;
  error?: string | undefined;
};

export type CheckboxBehaviourProperties = {
  label: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  checked?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  onCheckedChange?: ((checked: boolean) => void) | undefined;
  mixed?: boolean | undefined;
  selectsAll?: boolean | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  name?: string | undefined;
  value?: string | undefined;
  classNames?: CheckboxClassNames | undefined;
  doneMark?: ReactNode;
  mixedMark?: ReactNode;
  errorMark?: ReactNode;
};

export function CheckboxBehaviour({
  label,
  help,
  error,
  checked,
  defaultChecked,
  onCheckedChange,
  mixed,
  selectsAll = false,
  disabled: ownDisabled = false,
  required,
  name,
  value,
  classNames = {},
  doneMark,
  mixedMark,
  errorMark,
}: CheckboxBehaviourProperties) {
  const group = useCheckboxGroupCondition();
  const invalid = isShown(error) || group.invalid;
  const disabled = ownDisabled || group.disabled;

  return (
    <BaseField.Root
      className={classNames.root}
      invalid={invalid}
      disabled={disabled}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
    >
      <BaseField.Label className={classNames.label}>
        <BaseCheckbox.Root
          className={classNames.box}
          render={(boxProperties, state) => (
            <span
              {...boxProperties}
              data-checked={state.checked ? "" : undefined}
              data-mixed={state.indeterminate ? "" : undefined}
              data-disabled={disabled ? "" : undefined}
              aria-invalid={invalid ? true : boxProperties["aria-invalid"]}
            />
          )}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={(isChecked) => {
            onCheckedChange?.(isChecked);
          }}
          indeterminate={mixed}
          parent={selectsAll}
          disabled={disabled}
          required={required}
          name={name}
          value={value}
        >
          <BaseCheckbox.Indicator
            className={classNames.mark}
            render={(markProperties, state) => (
              <span {...markProperties}>
                {state.indeterminate ? mixedMark : doneMark}
              </span>
            )}
          />
        </BaseCheckbox.Root>
        <span className={classNames.labelText}>{label}</span>
      </BaseField.Label>
      {isShown(help) && (
        <BaseField.Description className={classNames.help}>
          {help}
        </BaseField.Description>
      )}
      {invalid && (
        <BaseField.Error className={classNames.error} match>
          {errorMark}
          {error}
        </BaseField.Error>
      )}
    </BaseField.Root>
  );
}
