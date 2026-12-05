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

type Continues = { start: boolean; end: boolean };

function useContinues(list: React.RefObject<HTMLDivElement | null>) {
  const [continues, setContinues] = useState<Continues>({
    start: false,
    end: false,
  });

  useEffect(() => {
    const row = list.current;

    if (row === null) {
      return;
    }

    const measure = () => {
      const scrolled = Math.abs(row.scrollLeft);
      const room = row.scrollWidth - row.clientWidth;

      setContinues({ start: scrolled > 1, end: room - scrolled > 1 });
    };

    const resizes = new ResizeObserver(measure);

    measure();
    row.addEventListener("scroll", measure, { passive: true });
    resizes.observe(row);

    return () => {
      row.removeEventListener("scroll", measure);
      resizes.disconnect();
    };
  }, [list]);

  return continues;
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
  const continues = useContinues(list);
  const firstEnabled = tabs.find((tab) => tab.disabled !== true)?.value;

  return (
    <Tabs.Root
      className={classNames.root}
      value={value}
      defaultValue={defaultValue ?? firstEnabled}
      onValueChange={(chosen: string) => {
        onValueChange?.(chosen);
      }}
    >
      <div className={classNames.row}>
        <Tabs.List
          ref={list}
          activateOnFocus
          aria-label={label}
          className={classNames.list}
          data-continues-start={continues.start ? "" : undefined}
          data-continues-end={continues.end ? "" : undefined}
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
          <Tabs.Indicator data-tabs-rule="" className={classNames.rule} />
        </Tabs.List>
      </div>
      {tabs.map((tab) => (
        <Tabs.Panel
          key={tab.value}
          value={tab.value}
          className={classNames.panel}
        >
          {tab.panel}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
