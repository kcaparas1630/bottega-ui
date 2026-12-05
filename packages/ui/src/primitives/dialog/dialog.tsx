import {
  DialogBehaviour,
  type DialogBehaviourProperties,
  type DialogClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import * as look from "./dialog-look";

export type DialogProperties = Omit<
  DialogBehaviourProperties,
  "classNames" | "closeMark"
> & {
  className?: string | undefined;
  classNames?: DialogClassNames | undefined;
};

const header = "flex items-start justify-between gap-4";

const title = mergeClasses(look.title, "pt-2");

const close =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-control border-2 border-sign-ink bg-panel-white text-sign-ink transition-[background-color,translate] duration-(--motion-quick) ease-(--ease-settle) hover:bg-stone-ground focus-visible:focus-ring active:translate-y-px motion-reduce:transition-none";

const body = "mt-6 grid content-start gap-4";

function CloseMark() {
  return (
    <svg
      className="size-[18px]"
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

export function Dialog({
  className,
  classNames = {},
  ...properties
}: DialogProperties) {
  return (
    <DialogBehaviour
      {...properties}
      closeMark={<CloseMark />}
      classNames={{
        backdrop: mergeClasses(look.backdrop, classNames.backdrop),
        viewport: mergeClasses(look.viewport, classNames.viewport),
        popup: mergeClasses(look.popup, className, classNames.popup),
        header: mergeClasses(header, classNames.header),
        title: mergeClasses(title, classNames.title),
        close: mergeClasses(close, classNames.close),
        description: mergeClasses(look.description, classNames.description),
        body: mergeClasses(body, classNames.body),
        actions: mergeClasses(look.actions, classNames.actions),
      }}
    />
  );
}
