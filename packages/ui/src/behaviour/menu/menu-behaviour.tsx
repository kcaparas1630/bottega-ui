"use client";

import { Menu } from "@base-ui/react/menu";
import type { ReactElement, ReactNode } from "react";

export type MenuClassNames = {
  positioner?: string | undefined;
  popup?: string | undefined;
};

export type MenuBehaviourProperties = {
  trigger: ReactElement;
  label: string;
  children: ReactNode;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  classNames?: MenuClassNames | undefined;
};

export type MenuItemBehaviourProperties = {
  children: ReactNode;
  onSelect?: (() => void) | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
};

export type MenuGroupClassNames = {
  group?: string | undefined;
  label?: string | undefined;
};

export type MenuGroupBehaviourProperties = {
  label: ReactNode;
  children: ReactNode;
  classNames?: MenuGroupClassNames | undefined;
};

const gap = 8;

const screenMargin = 16;

export function MenuBehaviour({
  trigger,
  label,
  children,
  open,
  defaultOpen,
  onOpenChange,
  classNames = {},
}: MenuBehaviourProperties) {
  return (
    <Menu.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      loopFocus
    >
      <Menu.Trigger render={trigger} />
      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="start"
          sideOffset={gap}
          collisionPadding={screenMargin}
          collisionAvoidance={{ side: "flip", align: "flip" }}
          className={classNames.positioner}
        >
          <Menu.Popup aria-label={label} className={classNames.popup}>
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function MenuItemBehaviour({
  children,
  onSelect,
  disabled,
  className,
}: MenuItemBehaviourProperties) {
  return (
    <Menu.Item onClick={onSelect} disabled={disabled} className={className}>
      {children}
    </Menu.Item>
  );
}

export function MenuSeparatorBehaviour({
  className,
}: {
  className?: string | undefined;
}) {
  return <Menu.Separator className={className} />;
}

export function MenuGroupBehaviour({
  label,
  children,
  classNames = {},
}: MenuGroupBehaviourProperties) {
  return (
    <Menu.Group className={classNames.group}>
      <Menu.GroupLabel className={classNames.label}>{label}</Menu.GroupLabel>
      {children}
    </Menu.Group>
  );
}
