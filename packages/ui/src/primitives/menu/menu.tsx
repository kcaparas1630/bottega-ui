"use client";

import {
  MenuBehaviour,
  MenuGroupBehaviour,
  MenuItemBehaviour,
  MenuSeparatorBehaviour,
  type MenuBehaviourProperties,
  type MenuClassNames,
  type MenuGroupBehaviourProperties,
  type MenuGroupClassNames,
  type MenuItemBehaviourProperties,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type MenuProperties = Omit<MenuBehaviourProperties, "classNames"> & {
  className?: string | undefined;
  classNames?: MenuClassNames | undefined;
};

export type MenuItemProperties = MenuItemBehaviourProperties & {
  destructive?: boolean | undefined;
};

export type MenuGroupProperties = Omit<
  MenuGroupBehaviourProperties,
  "classNames"
> & {
  classNames?: MenuGroupClassNames | undefined;
};

const positioner = "z-50";

const popup =
  "max-h-(--available-height) min-w-56 max-w-[calc(100vw-32px)] overflow-y-auto rounded-panel border-2 border-sign-ink bg-panel-white p-1.5 font-house text-sign-ink outline-none transition-opacity duration-(--motion-quick) ease-(--ease-settle) data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none";

const item =
  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control px-3 text-base font-semibold outline-none select-none data-highlighted:bg-sign-ink data-highlighted:text-panel-white data-disabled:cursor-default data-disabled:text-disabled-border data-disabled:data-highlighted:bg-disabled-fill data-disabled:data-highlighted:text-sign-ink";

const destructiveItem =
  "text-signal-red data-highlighted:bg-signal-red data-highlighted:text-panel-white";

const separator = "mx-1 my-1.5 h-0.5 bg-disabled-fill";

const groupLabel =
  "px-3 pt-2 pb-1 text-xs font-extrabold tracking-wider text-timetable-grey uppercase";

export function Menu({
  className,
  classNames = {},
  ...properties
}: MenuProperties) {
  return (
    <MenuBehaviour
      {...properties}
      classNames={{
        positioner: mergeClasses(positioner, classNames.positioner),
        popup: mergeClasses(popup, className, classNames.popup),
      }}
    />
  );
}

export function MenuItem({
  destructive = false,
  className,
  ...properties
}: MenuItemProperties) {
  return (
    <MenuItemBehaviour
      {...properties}
      className={mergeClasses(
        item,
        destructive ? destructiveItem : undefined,
        className,
      )}
    />
  );
}

export function MenuSeparator({
  className,
}: {
  className?: string | undefined;
}) {
  return (
    <MenuSeparatorBehaviour className={mergeClasses(separator, className)} />
  );
}

export function MenuGroup({
  classNames = {},
  ...properties
}: MenuGroupProperties) {
  return (
    <MenuGroupBehaviour
      {...properties}
      classNames={{
        group: classNames.group,
        label: mergeClasses(groupLabel, classNames.label),
      }}
    />
  );
}
