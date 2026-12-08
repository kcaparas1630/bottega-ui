import {
  TabsBehaviour,
  type TabsBehaviourProperties,
  type TabsClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type TabsProperties = Omit<TabsBehaviourProperties, "classNames"> & {
  className?: string | undefined;
  classNames?: TabsClassNames | undefined;
};

const row = "border-b-2 border-ink-edge";

const list =
  "relative -mb-0.5 flex gap-1 overflow-x-auto px-1.5 pt-1.5 pb-0.5 [scrollbar-width:none] [--tabs-fade:2.25rem] data-continues-end:[mask-image:linear-gradient(to_left,transparent,black_var(--tabs-fade))] data-continues-start:[mask-image:linear-gradient(to_right,transparent,black_var(--tabs-fade))] data-continues-start:data-continues-end:[mask-image:linear-gradient(to_right,transparent,black_var(--tabs-fade),black_calc(100%-var(--tabs-fade)),transparent)]";

const tab =
  "min-h-12 shrink-0 cursor-pointer whitespace-nowrap rounded-t-control px-3.5 py-3 font-house text-base leading-tight font-bold text-timetable-grey transition-[background-color,color] duration-(--motion-quick) ease-(--ease-settle) not-data-disabled:hover:bg-stone-ground not-data-disabled:hover:text-sign-ink focus-visible:focus-ring data-active:text-sign-ink data-disabled:cursor-not-allowed data-disabled:text-disabled-border data-disabled:line-through data-disabled:decoration-2 motion-reduce:transition-none";

const rule =
  "absolute bottom-0.5 left-(--tabs-rule-left) h-[5px] w-(--tabs-rule-width) bg-ink-edge transition-[left,width] duration-(--motion-travel) ease-(--ease-travel) motion-reduce:transition-none";

const panel =
  "pt-5 font-house text-base leading-normal text-sign-ink outline-none focus-visible:focus-ring";

export function Tabs({
  className,
  classNames = {},
  ...properties
}: TabsProperties) {
  return (
    <TabsBehaviour
      {...properties}
      classNames={{
        root: mergeClasses(className, classNames.root),
        row: mergeClasses(row, classNames.row),
        list: mergeClasses(list, classNames.list),
        tab: mergeClasses(tab, classNames.tab),
        rule: mergeClasses(rule, classNames.rule),
        panel: mergeClasses(panel, classNames.panel),
      }}
    />
  );
}
