import {
  CheckboxGroupBehaviour,
  type CheckboxGroupBehaviourProperties,
  type CheckboxGroupClassNames,
} from "@bottega/ui/behaviour";
import { mergeClasses } from "@bottega/ui/tokens";
import { ErrorMark } from "./marks";

export type CheckboxGroupProperties = Omit<
  CheckboxGroupBehaviourProperties,
  "classNames" | "errorMark"
> & {
  className?: string | undefined;
  classNames?: CheckboxGroupClassNames | undefined;
};

const root = "grid content-start gap-0.5 font-house text-sign-ink";

const legend = "mb-1 text-[15px] leading-tight font-bold";

const help = "mt-1 text-sm leading-5 font-medium text-timetable-grey";

const error =
  "flex items-start gap-1.5 text-sm leading-5 font-bold text-signal-red";

export function CheckboxGroup({
  className,
  classNames = {},
  ...properties
}: CheckboxGroupProperties) {
  return (
    <CheckboxGroupBehaviour
      {...properties}
      errorMark={<ErrorMark />}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        legend: mergeClasses(legend, classNames.legend),
        help: mergeClasses(help, classNames.help),
        error: mergeClasses(error, classNames.error),
      }}
    />
  );
}
