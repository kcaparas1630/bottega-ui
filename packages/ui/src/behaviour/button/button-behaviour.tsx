import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";

export type ButtonBehaviourProperties = ComponentProps<"button"> & {
  loading?: boolean | undefined;
  render?: ReactElement | undefined;
};

function LinkBehaviour({
  render,
  ...properties
}: Omit<ButtonBehaviourProperties, "render"> & { render: ReactElement }) {
  return useRender({
    render,
    props: {
      ...properties,
      type: undefined,
      disabled: undefined,
      loading: undefined,
    },
  });
}

function NativeButtonBehaviour({
  loading = false,
  disabled = false,
  ...properties
}: Omit<ButtonBehaviourProperties, "render">) {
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

export function ButtonBehaviour({
  render,
  ...properties
}: ButtonBehaviourProperties) {
  return render === undefined ? (
    <NativeButtonBehaviour {...properties} />
  ) : (
    <LinkBehaviour {...properties} render={render} />
  );
}
