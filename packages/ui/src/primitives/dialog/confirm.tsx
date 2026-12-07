import {
  ConfirmBehaviour,
  type ConfirmBehaviourProperties,
  type ConfirmClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import * as look from "./dialog-look";

export type ConfirmProperties = Omit<
  ConfirmBehaviourProperties,
  "classNames"
> & {
  className?: string | undefined;
  classNames?: ConfirmClassNames | undefined;
};

export function Confirm({
  className,
  classNames = {},
  ...properties
}: ConfirmProperties) {
  return (
    <ConfirmBehaviour
      {...properties}
      classNames={{
        backdrop: mergeClasses(look.backdrop, classNames.backdrop),
        viewport: mergeClasses(look.viewport, classNames.viewport),
        popup: mergeClasses(look.popup, className, classNames.popup),
        title: mergeClasses(look.title, classNames.title),
        description: mergeClasses(look.description, classNames.description),
        actions: mergeClasses(look.actions, classNames.actions),
      }}
    />
  );
}
