"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ReactNode } from "react";

export type SwitchClassNames = {
  root?: string | undefined;
  label?: string | undefined;
  labelText?: string | undefined;
  line?: string | undefined;
  thumb?: string | undefined;
  help?: string | undefined;
};

export type SwitchBehaviourProperties = {
  label: ReactNode;
  help?: ReactNode;
  checked?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  onCheckedChange?: ((checked: boolean) => void) | undefined;
  disabled?: boolean | undefined;
  name?: string | undefined;
  classNames?: SwitchClassNames | undefined;
};

function isShown(content: ReactNode) {
  return (
    content !== undefined &&
    content !== null &&
    content !== false &&
    content !== ""
  );
}

export function SwitchBehaviour({
  label,
  help,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled = false,
  name,
  classNames = {},
}: SwitchBehaviourProperties) {
  return (
    <BaseField.Root
      className={classNames.root}
      disabled={disabled}
      data-disabled={disabled ? "" : undefined}
    >
      <BaseField.Label className={classNames.label}>
        <span className={classNames.labelText}>{label}</span>
        <BaseSwitch.Root
          className={classNames.line}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={(isOn) => {
            onCheckedChange?.(isOn);
          }}
          disabled={disabled}
          name={name}
          render={(lineProperties, state) => (
            <span
              {...lineProperties}
              data-checked={state.checked ? "" : undefined}
              data-disabled={disabled ? "" : undefined}
            />
          )}
        >
          <BaseSwitch.Thumb
            className={classNames.thumb}
            render={(thumbProperties, state) => (
              <span
                {...thumbProperties}
                data-switch-thumb=""
                data-checked={state.checked ? "" : undefined}
              />
            )}
          />
        </BaseSwitch.Root>
      </BaseField.Label>
      {isShown(help) && (
        <BaseField.Description className={classNames.help}>
          {help}
        </BaseField.Description>
      )}
    </BaseField.Root>
  );
}
