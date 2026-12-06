"use client";

import {
  PopoverBehaviour,
  type PopoverBehaviourProperties,
  type PopoverClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import * as look from "./popover-look";

type Naming =
  | { title: PopoverBehaviourProperties["title"]; label?: undefined }
  | { title?: undefined; label: string };

export type PopoverProperties = Naming &
  Pick<
    PopoverBehaviourProperties,
    "trigger" | "children" | "open" | "defaultOpen" | "onOpenChange" | "arrow"
  > & {
    className?: string | undefined;
    classNames?: Omit<PopoverClassNames, "close"> | undefined;
  };

export function Popover({
  className,
  classNames = {},
  ...properties
}: PopoverProperties) {
  return (
    <PopoverBehaviour
      {...properties}
      classNames={{
        positioner: mergeClasses(look.positioner, classNames.positioner),
        popup: mergeClasses(look.popup, className, classNames.popup),
        arrow: mergeClasses(look.arrow, classNames.arrow),
        title: mergeClasses(look.title, classNames.title),
        description: mergeClasses(look.description, classNames.description),
        body: mergeClasses(look.body, classNames.body),
      }}
    />
  );
}
