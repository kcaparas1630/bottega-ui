"use client";

import { Tabs } from "@base-ui/react/tabs";
import { type ReactNode, useEffect, useRef, useState } from "react";

export type TabsTab = {
  value: string;
  label: ReactNode;
  panel: ReactNode;
  disabled?: boolean | undefined;
};

export type TabsClassNames = {
  root?: string | undefined;
  row?: string | undefined;
  list?: string | undefined;
  tab?: string | undefined;
  rule?: string | undefined;
  panel?: string | undefined;
};

export type TabsBehaviourProperties = {
  label: string;
  tabs: TabsTab[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  classNames?: TabsClassNames | undefined;
};

const focusable =
  "a[href], button:not([disabled]), input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled]), summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable='false']), [tabindex]:not([tabindex='-1'])";

function focusOnlyWhenEmpty(panel: HTMLDivElement | null) {
  if (panel === null) {
    return;
  }

  const update = () => {
    const stop = panel.querySelector(focusable) === null ? 0 : -1;

    if (panel.tabIndex !== stop) {
      panel.tabIndex = stop;
    }
  };

  const changes = new MutationObserver(update);

  update();
  changes.observe(panel, {
    childList: true,
    subtree: true,
    attributeFilter: ["href", "disabled", "tabindex", "type"],
  });

  return () => {
    changes.disconnect();
  };
}

type OverflowEdges = { start: boolean; end: boolean };

function useOverflowEdges(list: React.RefObject<HTMLDivElement | null>) {
  const [edges, setEdges] = useState<OverflowEdges>({
    start: false,
    end: false,
  });

  useEffect(() => {
    const tabList = list.current;

    if (tabList === null) {
      return;
    }

    const measure = () => {
      const scrolled = Math.abs(tabList.scrollLeft);
      const room = tabList.scrollWidth - tabList.clientWidth;

      setEdges({ start: scrolled > 1, end: room - scrolled > 1 });
    };

    const resizes = new ResizeObserver(measure);

    measure();
    tabList.addEventListener("scroll", measure, { passive: true });
    resizes.observe(tabList);

    return () => {
      tabList.removeEventListener("scroll", measure);
      resizes.disconnect();
    };
  }, [list]);

  return edges;
}

export function TabsBehaviour({
  label,
  tabs,
  value,
  defaultValue,
  onValueChange,
  classNames = {},
}: TabsBehaviourProperties) {
  const list = useRef<HTMLDivElement>(null);
  const overflow = useOverflowEdges(list);
  const firstEnabled = tabs.find((tab) => tab.disabled !== true)?.value;

  return (
    <Tabs.Root
      className={classNames.root}
      value={value}
      defaultValue={defaultValue ?? firstEnabled}
      onValueChange={onValueChange}
    >
      <div className={classNames.row}>
        <Tabs.List
          ref={list}
          activateOnFocus
          aria-label={label}
          className={classNames.list}
          data-continues-start={overflow.start ? "" : undefined}
          data-continues-end={overflow.end ? "" : undefined}
        >
          {tabs.map((tab) => (
            <Tabs.Tab
              key={tab.value}
              value={tab.value}
              disabled={tab.disabled}
              className={classNames.tab}
            >
              {tab.label}
            </Tabs.Tab>
          ))}
          <Tabs.Indicator
            data-tabs-rule=""
            className={`[--tabs-rule-left:var(--active-tab-left)] [--tabs-rule-width:var(--active-tab-width)] ${classNames.rule ?? ""}`}
          />
        </Tabs.List>
      </div>
      {tabs.map((tab) => (
        <Tabs.Panel
          key={tab.value}
          value={tab.value}
          className={classNames.panel}
          ref={focusOnlyWhenEmpty}
        >
          {tab.panel}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
