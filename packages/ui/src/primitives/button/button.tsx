import { Pressable, type PressableProperties } from "../../behaviour/button";
import { mergeClasses } from "../../tokens";

export type ButtonVariant = "primary" | "quiet" | "destructive";

export type ButtonProperties = PressableProperties & {
  variant?: ButtonVariant;
};

const shape =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-control border-2 border-sign-ink px-[22px] py-2.5 text-center font-house text-base leading-tight font-bold transition-[background-color,color,translate] duration-(--motion-quick) ease-(--ease-settle) focus-visible:focus-ring not-data-disabled:active:translate-y-px not-data-disabled:active:duration-0 motion-reduce:transition-none aria-busy:cursor-progress data-disabled:not-aria-busy:cursor-not-allowed data-disabled:not-aria-busy:border-disabled-border data-disabled:not-aria-busy:bg-disabled-fill data-disabled:not-aria-busy:text-timetable-grey";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-line-yellow text-sign-ink not-data-disabled:hover:bg-yellow-deep not-data-disabled:active:bg-sign-ink not-data-disabled:active:text-panel-white aria-busy:bg-yellow-deep",
  quiet:
    "bg-panel-white text-sign-ink not-data-disabled:hover:bg-sign-ink not-data-disabled:hover:text-panel-white not-data-disabled:active:bg-sign-ink not-data-disabled:active:text-panel-white",
  destructive:
    "bg-signal-red text-panel-white not-data-disabled:hover:bg-signal-red-deep not-data-disabled:active:bg-sign-ink aria-busy:bg-signal-red-deep",
};

function LoadingMark() {
  return (
    <svg
      className="size-[18px] shrink-0 animate-spin motion-reduce:animate-none"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9 2a7 7 0 1 0 7 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Button({
  variant = "quiet",
  loading = false,
  className,
  children,
  ...properties
}: ButtonProperties) {
  return (
    <Pressable
      type="button"
      {...properties}
      loading={loading}
      className={mergeClasses(shape, variantClasses[variant], className)}
    >
      {loading && <LoadingMark />}
      {children}
    </Pressable>
  );
}
