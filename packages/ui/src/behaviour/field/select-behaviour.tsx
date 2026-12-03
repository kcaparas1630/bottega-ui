"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import type { ReactNode } from "react";
import { useFieldCondition } from "./field-context";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean | undefined;
};

export type SelectClassNames = {
  trigger?: string | undefined;
  value?: string | undefined;
  arrow?: string | undefined;
  positioner?: string | undefined;
  popup?: string | undefined;
  option?: string | undefined;
  optionMark?: string | undefined;
  optionText?: string | undefined;
};

export type SelectBehaviourProperties = {
  options: readonly SelectOption[];
  placeholder?: ReactNode;
  value?: string | null | undefined;
  defaultValue?: string | null | undefined;
  onValueChange?: ((value: string | null) => void) | undefined;
  name?: string | undefined;
  required?: boolean | undefined;
  classNames?: SelectClassNames | undefined;
  arrowMark?: ReactNode;
  doneMark?: ReactNode;
};

export function SelectBehaviour({
  options,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  classNames = {},
  arrowMark,
  doneMark,
}: SelectBehaviourProperties) {
  const { invalid, disabled } = useFieldCondition();

  return (
    <BaseSelect.Root<string>
      items={options.map((option) => ({
        value: option.value,
        label: option.label,
      }))}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(chosen) => {
        onValueChange?.(chosen);
      }}
      name={name}
      required={required}
      disabled={disabled}
    >
      <BaseSelect.Trigger
        className={classNames.trigger}
        aria-invalid={invalid ? true : undefined}
        render={(triggerProperties, state) => (
          <button
            {...triggerProperties}
            type="button"
            data-open={state.open ? "" : undefined}
            data-invalid={invalid ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
          />
        )}
      >
        <BaseSelect.Value
          className={classNames.value}
          placeholder={placeholder}
          render={(valueProperties, state) => (
            <span
              {...valueProperties}
              data-placeholder={state.placeholder ? "" : undefined}
            />
          )}
        />
        <BaseSelect.Icon className={classNames.arrow}>
          {arrowMark}
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          className={classNames.positioner}
          alignItemWithTrigger={false}
          side="bottom"
          sideOffset={4}
        >
          <BaseSelect.Popup className={classNames.popup}>
            {options.map((option) => (
              <BaseSelect.Item
                key={option.value}
                value={option.value}
                label={option.label}
                disabled={option.disabled}
                className={classNames.option}
                render={(optionProperties, state) => (
                  <div
                    {...optionProperties}
                    data-highlighted={state.highlighted ? "" : undefined}
                    data-chosen={state.selected ? "" : undefined}
                    data-disabled={state.disabled ? "" : undefined}
                  />
                )}
              >
                <BaseSelect.ItemIndicator className={classNames.optionMark}>
                  {doneMark}
                </BaseSelect.ItemIndicator>
                <BaseSelect.ItemText className={classNames.optionText}>
                  {option.label}
                </BaseSelect.ItemText>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
