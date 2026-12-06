"use client";

import {
  PopoverBehaviour,
  type PopoverBehaviourProperties,
  type PopoverClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import { CloseMark } from "./close-mark";
import * as look from "./popover-look";

type Naming =
  | { title: PopoverBehaviourProperties["title"]; label?: string | undefined }
  | { title?: undefined; label: string };

export type PopoverProperties = Naming &
  Pick<
    PopoverBehaviourProperties,
    | "trigger"
    | "children"
    | "open"
    | "defaultOpen"
    | "onOpenChange"
    | "closeButton"
    | "closeName"
  > & {
    className?: string | undefined;
    classNames?: PopoverClassNames | undefined;
  };

const body = "grid gap-3 [&:not(:first-child)]:mt-3";

export function Popover({
  closeButton = false,
  className,
  classNames = {},
  ...properties
}: PopoverProperties) {
  return (
    <PopoverBehaviour
      {...properties}
      closeButton={closeButton}
      closeMark={<CloseMark />}
      classNames={{
        positioner: mergeClasses(look.positioner, classNames.positioner),
        popup: mergeClasses(
          look.popup,
          closeButton ? look.roomForClose : undefined,
          className,
          classNames.popup,
        ),
        arrow: mergeClasses(look.arrow, classNames.arrow),
        title: mergeClasses(look.title, classNames.title),
        close: mergeClasses(look.close, classNames.close),
        description: mergeClasses(look.description, classNames.description),
        body: mergeClasses(body, classNames.body),
      }}
    />
  );
}
