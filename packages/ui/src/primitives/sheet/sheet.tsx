import {
  SheetBehaviour,
  type SheetBehaviourProperties,
  type SheetClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type SheetProperties = Omit<
  SheetBehaviourProperties,
  "classNames" | "closeMark"
> & {
  className?: string | undefined;
  classNames?: SheetClassNames | undefined;
};

const backdrop =
  "fixed inset-0 bg-sign-ink/(--opacity-dim) opacity-[calc(1-var(--sheet-swipe-progress))] transition-opacity duration-(--motion-travel) ease-(--ease-travel) data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-(--motion-return) data-ending-style:ease-(--ease-settle) data-swiping:duration-0 motion-reduce:transition-none";

const viewport = "fixed inset-0 flex items-end sm:items-stretch";

const popup =
  "relative flex max-h-[85dvh] w-full flex-col overflow-y-auto rounded-t-panel border-t-2 border-sign-ink bg-panel-white px-6 pt-2.5 pb-7 font-house text-sign-ink outline-none translate-y-(--sheet-swipe-y) transition-[translate] duration-(--motion-travel) ease-(--ease-travel) data-starting-style:translate-y-full data-ending-style:translate-y-full data-ending-style:duration-(--motion-return) data-ending-style:ease-(--ease-settle) data-swiping:duration-0 motion-reduce:transition-none sm:max-h-none sm:w-96 sm:rounded-none sm:border-t-0 sm:border-e-2 sm:p-6 sm:translate-y-0 sm:translate-x-(--sheet-swipe-x) sm:data-starting-style:translate-y-0 sm:data-starting-style:-translate-x-full sm:data-ending-style:translate-y-0 sm:data-ending-style:-translate-x-full sm:rtl:data-starting-style:translate-x-full sm:rtl:data-ending-style:translate-x-full sm:data-[side=end]:ms-auto sm:data-[side=end]:border-e-0 sm:data-[side=end]:border-s-2 sm:data-[side=end]:data-starting-style:translate-x-full sm:data-[side=end]:data-ending-style:translate-x-full sm:rtl:data-[side=end]:data-starting-style:-translate-x-full sm:rtl:data-[side=end]:data-ending-style:-translate-x-full";

const grip = "mx-auto mb-3.5 block h-1 w-11 rounded-full bg-sign-ink sm:hidden";

const header = "mb-4 flex items-start justify-between gap-4";

const title = "pt-2 text-panel-title leading-tight font-bold";

const close =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-control border-2 border-sign-ink bg-panel-white text-sign-ink transition-[background-color,translate] duration-(--motion-quick) ease-(--ease-settle) hover:bg-stone-ground focus-visible:focus-ring active:translate-y-px motion-reduce:transition-none";

const body = "grid content-start gap-4";

function CloseMark() {
  return (
    <svg
      className="size-mark"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 3l12 12M15 3 3 15"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function Sheet({
  className,
  classNames = {},
  ...properties
}: SheetProperties) {
  return (
    <SheetBehaviour
      {...properties}
      closeMark={<CloseMark />}
      classNames={{
        backdrop: mergeClasses(backdrop, classNames.backdrop),
        viewport: mergeClasses(viewport, classNames.viewport),
        popup: mergeClasses(popup, className, classNames.popup),
        grip: mergeClasses(grip, classNames.grip),
        header: mergeClasses(header, classNames.header),
        title: mergeClasses(title, classNames.title),
        close: mergeClasses(close, classNames.close),
        body: mergeClasses(body, classNames.body),
      }}
    />
  );
}
