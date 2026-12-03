"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import type { ReactNode } from "react";
import { isShown, useRadioGroupCondition } from "./radio-group-context";

export type RadioClassNames = {
  root?: string | undefined;
  label?: string | undefined;
  ring?: string | undefined;
  mark?: string | undefined;
  labelText?: string | undefined;
  help?: string | undefined;
};

export type RadioBehaviourProperties = {
  value: string;
  label: ReactNode;
  help?: ReactNode;
  disabled?: boolean | undefined;
  classNames?: RadioClassNames | undefined;
};

export function RadioBehaviour({
  value,
  label,
  help,
  disabled: ownDisabled = false,
  classNames = {},
}: RadioBehaviourProperties) {
  const group = useRadioGroupCondition();
  const disabled = ownDisabled || group.disabled;

  return (
    <BaseField.Root
      className={classNames.root}
      disabled={disabled}
      data-disabled={disabled ? "" : undefined}
    >
      <BaseField.Label className={classNames.label}>
        <BaseRadio.Root
          value={value}
          disabled={disabled}
          className={classNames.ring}
          render={(ringProperties, state) => (
            <span
              {...ringProperties}
              data-checked={state.checked ? "" : undefined}
              data-disabled={disabled ? "" : undefined}
              data-invalid={group.invalid ? "" : undefined}
              tabIndex={disabled ? -1 : ringProperties.tabIndex}
            />
          )}
        >
          <BaseRadio.Indicator className={classNames.mark} />
        </BaseRadio.Root>
        <span className={classNames.labelText}>{label}</span>
      </BaseField.Label>
      {isShown(help) && (
        <BaseField.Description className={classNames.help}>
          {help}
        </BaseField.Description>
      )}
    </BaseField.Root>
  );
}
