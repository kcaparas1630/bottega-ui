import {
  AccordionBehaviour,
  AccordionItemBehaviour,
  type AccordionBehaviourProperties,
  type AccordionItemBehaviourProperties,
  type AccordionItemClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type AccordionProperties = AccordionBehaviourProperties;

export type AccordionItemProperties = Omit<
  AccordionItemBehaviourProperties,
  "arrowMark" | "classNames"
> & {
  className?: string | undefined;
  classNames?: AccordionItemClassNames | undefined;
};

const accordion = "border-y-2 border-sign-ink font-house text-sign-ink";

const item = "border-disabled-fill not-first:border-t-2";

const titleHeading = "m-0 flex";

const title =
  "relative flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-1 py-3.5 text-start text-body-large leading-snug font-bold text-sign-ink transition-[background-color,color] duration-(--motion-quick) ease-(--ease-settle) not-data-disabled:hover:bg-stone-ground not-data-disabled:active:bg-sign-ink not-data-disabled:active:text-panel-white not-data-disabled:active:duration-(--motion-depart) focus-visible:z-10 focus-visible:rounded-control focus-visible:focus-ring data-disabled:cursor-not-allowed data-disabled:text-disabled-border motion-reduce:transition-none";

const titleText =
  "min-w-0 flex-1 break-words in-data-disabled:line-through in-data-disabled:decoration-2";

const arrow =
  "size-mark shrink-0 transition-transform duration-(--motion-quick) ease-(--ease-settle) in-data-open:rotate-180 motion-reduce:transition-none";

const panel =
  "h-(--accordion-panel-height) overflow-hidden transition-[height] duration-(--motion-arrive) ease-(--ease-settle) data-opening:h-0 data-closing:h-0 data-closing:duration-(--motion-quick) motion-reduce:transition-none";

const content =
  "max-w-[46ch] px-1 pb-[18px] text-base leading-normal font-medium text-timetable-grey";

function ArrowMark() {
  return (
    <svg
      className="size-full"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 6 8 10.5 12.5 6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Accordion({ className, ...properties }: AccordionProperties) {
  return (
    <AccordionBehaviour
      {...properties}
      className={mergeClasses(accordion, className)}
    />
  );
}

export function AccordionItem({
  className,
  classNames = {},
  ...properties
}: AccordionItemProperties) {
  return (
    <AccordionItemBehaviour
      {...properties}
      arrowMark={<ArrowMark />}
      classNames={{
        item: mergeClasses(item, className, classNames.item),
        titleHeading: mergeClasses(titleHeading, classNames.titleHeading),
        title: mergeClasses(title, classNames.title),
        titleText: mergeClasses(titleText, classNames.titleText),
        arrow: mergeClasses(arrow, classNames.arrow),
        panel: mergeClasses(panel, classNames.panel),
        content: mergeClasses(content, classNames.content),
      }}
    />
  );
}
