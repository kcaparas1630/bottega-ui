import {
  PagerBehaviour,
  type PagerBehaviourProperties,
  type PagerClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type PagerProperties = Omit<
  PagerBehaviourProperties,
  "classNames" | "previousMark" | "nextMark"
> & {
  className?: string | undefined;
  classNames?: PagerClassNames | undefined;
};

const root =
  "@container/pager w-full border-t-2 border-sign-ink pt-8 font-house text-sign-ink";

const links = "grid gap-4 @min-[40rem]/pager:grid-cols-2";

const link =
  "group/pager-link grid min-h-24 min-w-0 content-center gap-1.5 rounded-panel border-2 border-sign-ink bg-panel-white px-5 py-4 transition-[background-color] duration-(--motion-quick) ease-(--ease-settle) hover:bg-stone-ground focus-visible:focus-ring active:bg-sign-ink active:text-panel-white active:duration-(--motion-depart) motion-reduce:transition-none";

const nextLink = "justify-items-end text-end @min-[40rem]/pager:col-start-2";

const direction =
  "flex items-center gap-2 text-[15px] leading-tight font-bold text-timetable-grey group-active/pager-link:text-panel-white";

const title =
  "min-w-0 text-2xl font-extrabold tracking-[-0.02em] wrap-anywhere";

const arrow =
  "size-[18px] shrink-0 transition-[translate] duration-(--motion-depart) ease-(--ease-settle) motion-safe:group-hover/pager-link:duration-(--motion-quick)";

const previousArrow =
  "ltr:rotate-180 motion-safe:ltr:group-hover/pager-link:-translate-x-(--motion-arrow-depart) motion-safe:ltr:group-active/pager-link:-translate-x-(--motion-arrow-depart) motion-safe:rtl:group-hover/pager-link:translate-x-(--motion-arrow-depart) motion-safe:rtl:group-active/pager-link:translate-x-(--motion-arrow-depart)";

const nextArrow =
  "rtl:rotate-180 motion-safe:ltr:group-hover/pager-link:translate-x-(--motion-arrow-depart) motion-safe:ltr:group-active/pager-link:translate-x-(--motion-arrow-depart) motion-safe:rtl:group-hover/pager-link:-translate-x-(--motion-arrow-depart) motion-safe:rtl:group-active/pager-link:-translate-x-(--motion-arrow-depart)";

function Arrow({ className }: { className: string }) {
  return (
    <svg
      data-pager-arrow=""
      className={mergeClasses(arrow, className)}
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

export function Pager({
  className,
  classNames = {},
  ...properties
}: PagerProperties) {
  return (
    <PagerBehaviour
      {...properties}
      previousMark={<Arrow className={previousArrow} />}
      nextMark={<Arrow className={nextArrow} />}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        links: mergeClasses(links, classNames.links),
        previous: mergeClasses(link, classNames.previous),
        next: mergeClasses(link, nextLink, classNames.next),
        direction: mergeClasses(direction, classNames.direction),
        title: mergeClasses(title, classNames.title),
      }}
    />
  );
}
