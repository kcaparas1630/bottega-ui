import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";

export type ButtonBehaviourProperties = ComponentProps<"button"> & {
  loading?: boolean | undefined;
};

export function ButtonBehaviour({
  loading = false,
  disabled = false,
  ...properties
}: ButtonBehaviourProperties) {
  const ignoresPresses = disabled || loading;

  return (
    <BaseButton
      {...properties}
      disabled={ignoresPresses}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      data-disabled={ignoresPresses ? "" : undefined}
      data-loading={loading ? "" : undefined}
    />
  );
}
