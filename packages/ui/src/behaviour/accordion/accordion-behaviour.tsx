"use client";

import { Accordion } from "@base-ui/react/accordion";
import { createContext, useContext, type ReactNode } from "react";

export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

export type AccordionBehaviourProperties = {
  children: ReactNode;
  multiple?: boolean | undefined;
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  headingLevel?: AccordionHeadingLevel | undefined;
  className?: string | undefined;
};

export type AccordionItemClassNames = {
  item?: string | undefined;
  titleHeading?: string | undefined;
  title?: string | undefined;
  titleText?: string | undefined;
  arrow?: string | undefined;
  panel?: string | undefined;
  content?: string | undefined;
};

export type AccordionItemBehaviourProperties = {
  value: string;
  title: ReactNode;
  children: ReactNode;
  disabled?: boolean | undefined;
  arrowMark?: ReactNode;
  classNames?: AccordionItemClassNames | undefined;
};

const headings = { 2: "h2", 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const;

const HeadingLevelContext = createContext<AccordionHeadingLevel>(3);

export function AccordionBehaviour({
  children,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  headingLevel = 3,
  className,
}: AccordionBehaviourProperties) {
  return (
    <HeadingLevelContext value={headingLevel}>
      <Accordion.Root<string>
        className={className}
        multiple={multiple}
        hiddenUntilFound
        value={value}
        defaultValue={defaultValue}
        onValueChange={(open) => {
          onValueChange?.(open);
        }}
      >
        {children}
      </Accordion.Root>
    </HeadingLevelContext>
  );
}

export function AccordionItemBehaviour({
  value,
  title,
  children,
  disabled = false,
  arrowMark,
  classNames = {},
}: AccordionItemBehaviourProperties) {
  const Heading = headings[useContext(HeadingLevelContext)];

  return (
    <Accordion.Item
      value={value}
      disabled={disabled}
      className={classNames.item}
      render={(itemProperties, state) => (
        <div
          {...itemProperties}
          data-open={state.open ? "" : undefined}
          data-disabled={state.disabled ? "" : undefined}
        />
      )}
    >
      <Accordion.Header
        className={classNames.titleHeading}
        render={(headingProperties) => <Heading {...headingProperties} />}
      >
        <Accordion.Trigger
          className={classNames.title}
          render={(triggerProperties, state) => (
            <button
              {...triggerProperties}
              data-open={state.open ? "" : undefined}
              data-disabled={state.disabled ? "" : undefined}
            />
          )}
        >
          <span className={classNames.titleText}>{title}</span>
          <span className={classNames.arrow}>{arrowMark}</span>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel
        className={classNames.panel}
        render={(panelProperties, state) => (
          <div
            {...panelProperties}
            data-open={state.open ? "" : undefined}
            data-opening={
              state.transitionStatus === "starting" ? "" : undefined
            }
            data-closing={state.transitionStatus === "ending" ? "" : undefined}
          />
        )}
      >
        <div className={classNames.content}>{children}</div>
      </Accordion.Panel>
    </Accordion.Item>
  );
}
