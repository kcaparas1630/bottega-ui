import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";

type NativeButtonProperties = ComponentProps<"button"> & {
  loading?: boolean | undefined;
};

type LinkButtonProperties = Omit<ComponentProps<"a">, "type"> & {
  render: ReactElement;
  loading?: undefined;
  disabled?: undefined;
};

export type ButtonBehaviourProperties =
  NativeButtonProperties | LinkButtonProperties;

export function isLinkButton(
  properties: ButtonBehaviourProperties,
): properties is LinkButtonProperties {
  return "render" in properties;
}

function LinkBehaviour({ render, ...properties }: LinkButtonProperties) {
  return useRender({ render, props: properties });
}

function NativeButtonBehaviour({
  loading = false,
  disabled = false,
  ...properties
}: NativeButtonProperties) {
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

export function ButtonBehaviour(properties: ButtonBehaviourProperties) {
  if (isLinkButton(properties)) return <LinkBehaviour {...properties} />;

  return <NativeButtonBehaviour {...properties} />;
}
