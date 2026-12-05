import {
  ButtonBehaviour,
  type ButtonBehaviourProperties,
  isLinkButton,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import type { ReactElement } from "react";

export const buttonVariants = ["quiet", "primary", "destructive"] as const;

export type ButtonVariant = (typeof buttonVariants)[number];

type ButtonStyle<Variant extends ButtonVariant> = [Variant] extends [
  "destructive",
]
  ? { variant: "destructive"; forward?: false | undefined }
  : { variant?: Variant | undefined; forward?: boolean | undefined };

type LinkBehaviour = Extract<
  ButtonBehaviourProperties,
  { render: ReactElement }
>;

type NativeBehaviour = Exclude<
  ButtonBehaviourProperties,
  { render: ReactElement }
>;

type LinkProperties = LinkBehaviour & {
  variant?: ButtonVariant | undefined;
  forward?: boolean | undefined;
};

type NativeProperties = NativeBehaviour & {
  variant?: ButtonVariant | undefined;
  forward?: boolean | undefined;
};

export type ButtonProperties<Variant extends ButtonVariant = ButtonVariant> = (
  NativeBehaviour | LinkBehaviour
) &
  ButtonStyle<Variant>;

const shape =
  "group/button relative inline-flex min-h-12 overflow-hidden cursor-pointer items-center justify-center gap-2.5 rounded-control border-2 border-sign-ink px-[22px] py-2.5 text-center font-house text-base leading-tight font-bold transition-[background-color,color,translate] duration-(--motion-quick) ease-(--ease-settle) focus-visible:focus-ring not-data-disabled:active:translate-y-px not-data-disabled:active:duration-(--motion-depart) motion-reduce:transition-none data-loading:cursor-progress data-disabled:not-data-loading:cursor-not-allowed data-disabled:not-data-loading:border-disabled-border data-disabled:not-data-loading:bg-disabled-fill data-disabled:not-data-loading:text-timetable-grey";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-line-yellow text-sign-ink not-data-disabled:hover:bg-yellow-deep not-data-disabled:active:bg-sign-ink not-data-disabled:active:text-panel-white",
  quiet:
    "bg-panel-white text-sign-ink not-data-disabled:hover:bg-stone-ground not-data-disabled:active:bg-sign-ink not-data-disabled:active:text-panel-white",
  destructive:
    "bg-signal-red text-panel-white not-data-disabled:hover:bg-signal-red-deep not-data-disabled:active:bg-sign-ink",
};

function LoadingMark() {
  return (
    <span
      data-loading-mark=""
      className="absolute inset-x-3 bottom-1.5 h-[3px] overflow-hidden rounded-full motion-safe:bg-current/25"
      aria-hidden="true"
    >
      <span className="block h-full w-1/3 rounded-full bg-current motion-safe:animate-loading-travel motion-reduce:w-full motion-reduce:animate-loading-fade" />
    </span>
  );
}

function ForwardArrow() {
  return (
    <svg
      data-forward-arrow=""
      className="size-[18px] shrink-0 transition-[translate] duration-(--motion-depart) ease-(--ease-settle) motion-safe:group-hover/button:translate-x-(--motion-arrow-depart) motion-safe:group-hover/button:duration-(--motion-quick) motion-safe:group-active/button:translate-x-(--motion-arrow-depart) group-data-disabled/button:translate-x-0!"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 9h13m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

function LinkButton({
  variant = "quiet",
  forward = false,
  className,
  children,
  ...link
}: LinkProperties) {
  return (
    <ButtonBehaviour
      {...link}
      className={mergeClasses(shape, variantClasses[variant], className)}
    >
      {children}
      {forward && variant !== "destructive" && <ForwardArrow />}
    </ButtonBehaviour>
  );
}

function NativeButton({
  variant = "quiet",
  loading = false,
  forward = false,
  className,
  children,
  ...button
}: NativeProperties) {
  return (
    <ButtonBehaviour
      type="button"
      {...button}
      loading={loading}
      className={mergeClasses(shape, variantClasses[variant], className)}
    >
      {loading && <LoadingMark />}
      {children}
      {forward && variant !== "destructive" && <ForwardArrow />}
    </ButtonBehaviour>
  );
}

export function Button<Variant extends ButtonVariant = "quiet">(
  properties: ButtonProperties<Variant>,
) {
  return isLinkButton(properties) ? (
    <LinkButton {...properties} />
  ) : (
    <NativeButton {...properties} />
  );
}
