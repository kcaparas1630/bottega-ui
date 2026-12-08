import {
  ButtonBehaviour,
  type ButtonBehaviourProperties,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export const buttonVariants = [
  "quiet",
  "primary",
  "destructive",
  "link",
] as const;

export type ButtonVariant = (typeof buttonVariants)[number];

export type ButtonProperties = ButtonBehaviourProperties &
  (
    | {
        variant?: "primary" | "quiet" | undefined;
        forward?: boolean | undefined;
      }
    | { variant: "destructive" | "link"; forward?: false | undefined }
  );

const shape =
  "group/button relative inline-flex min-h-12 overflow-hidden cursor-pointer items-center justify-center gap-2.5 rounded-control border-2 border-ink-edge px-[22px] py-2.5 text-center font-house text-base leading-tight font-bold transition-[background-color,color,translate] duration-(--motion-quick) ease-(--ease-settle) focus-visible:focus-ring not-data-disabled:active:translate-y-px not-data-disabled:active:duration-(--motion-depart) motion-reduce:transition-none data-loading:cursor-progress data-disabled:not-data-loading:cursor-not-allowed data-disabled:not-data-loading:border-disabled-border data-disabled:not-data-loading:bg-disabled-fill data-disabled:not-data-loading:text-timetable-grey";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-line-yellow text-on-yellow not-data-disabled:hover:bg-yellow-deep not-data-disabled:active:bg-ink-edge not-data-disabled:active:text-panel-white",
  quiet:
    "bg-panel-white text-sign-ink not-data-disabled:hover:bg-stone-ground not-data-disabled:active:bg-ink-edge not-data-disabled:active:text-panel-white",
  destructive:
    "bg-signal-red text-on-red not-data-disabled:hover:bg-signal-red-deep not-data-disabled:active:bg-ink-edge not-data-disabled:active:text-panel-white",
  link: "-mx-1 min-h-6 justify-start transition-[text-decoration-thickness,color,translate] overflow-visible border-0 bg-transparent px-1 py-1 text-left align-baseline [&>[data-loading-mark]]:inset-x-1 [&>[data-loading-mark]]:bottom-0.5 text-sign-ink underline decoration-2 underline-offset-[5px] not-data-disabled:hover:decoration-4 not-data-disabled:active:decoration-4 data-loading:no-underline data-disabled:not-data-loading:bg-transparent data-disabled:no-underline",
};

const heldInTheMiddleOnWholePixels =
  "motion-reduce:mx-auto motion-reduce:ml-[round(33.333%,1px)] motion-reduce:w-[round(33.333%,1px)]";

function LoadingMark() {
  return (
    <span
      data-loading-mark=""
      className="absolute inset-x-3 bottom-1.5 h-[3px] overflow-hidden rounded-full bg-current/25"
      aria-hidden="true"
    >
      <span
        className={mergeClasses(
          "block h-full w-1/3 rounded-full bg-current motion-safe:animate-loading-travel motion-reduce:animate-loading-fade",
          heldInTheMiddleOnWholePixels,
        )}
      />
    </span>
  );
}

function ForwardArrow() {
  return (
    <svg
      data-forward-arrow=""
      className="size-mark shrink-0 transition-[translate] duration-(--motion-depart) ease-(--ease-settle) motion-safe:group-hover/button:translate-x-(--motion-arrow-depart) motion-safe:group-hover/button:duration-(--motion-quick) motion-safe:group-active/button:translate-x-(--motion-arrow-depart) group-data-disabled/button:translate-x-0!"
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

export function Button({
  variant = "quiet",
  loading = false,
  forward = false,
  className,
  children,
  ...properties
}: ButtonProperties) {
  return (
    <ButtonBehaviour
      type="button"
      {...properties}
      loading={loading}
      className={mergeClasses(shape, variantClasses[variant], className)}
    >
      {loading && properties.render === undefined && <LoadingMark />}
      {children}
      {forward && <ForwardArrow />}
    </ButtonBehaviour>
  );
}
