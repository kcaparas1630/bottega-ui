import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";

export type PressableProperties = ComponentProps<"button"> & {
  loading?: boolean;
};

export function Pressable({
  loading = false,
  disabled = false,
  ...properties
}: PressableProperties) {
  return (
    <BaseButton
      {...properties}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
    />
  );
}
