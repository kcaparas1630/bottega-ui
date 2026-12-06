import {
  CodeBlockBehaviour,
  type CodeBlockBehaviourProperties,
  type CodeBlockClassNames,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";

export type CodeBlockProperties = Omit<
  CodeBlockBehaviourProperties,
  "classNames" | "copyMark" | "copiedMark"
> & {
  className?: string | undefined;
  classNames?: CodeBlockClassNames | undefined;
};

const root =
  "min-w-0 overflow-hidden rounded-panel border-2 border-sign-ink bg-panel-white font-house text-sign-ink";

const header =
  "flex min-h-12 items-center gap-3 border-b-2 border-sign-ink bg-stone-ground py-1.5 ps-4 pe-1.5";

const language = "min-w-0 flex-1 truncate text-sm font-bold";

const changes = "flex shrink-0 gap-2.5 font-mono text-sm font-bold";

const added = "text-code-string";

const removed = "text-code-tag";

const copy =
  "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-control border-2 border-sign-ink bg-panel-white px-3.5 text-[15px] font-bold text-sign-ink transition-[background-color,translate] duration-(--motion-quick) ease-(--ease-settle) hover:bg-stone-ground focus-visible:focus-ring data-failed:border-signal-red data-failed:text-signal-red data-failed:invalid-edge active:translate-y-px motion-reduce:transition-none";

const scroller =
  "overflow-x-auto outline-none focus-visible:focus-ring focus-visible:[--inner-edge:inset_0_0_0_3px_var(--color-sign-ink)] [--code-fade:2.25rem] data-continues-end:[mask-image:linear-gradient(to_left,transparent,black_var(--code-fade))] data-continues-start:[mask-image:linear-gradient(to_right,transparent,black_var(--code-fade))] data-continues-start:data-continues-end:[mask-image:linear-gradient(to_right,transparent,black_var(--code-fade),black_calc(100%-var(--code-fade)),transparent)]";

const code =
  "m-0 w-max min-w-full py-3.5 font-mono text-[13.5px] leading-[1.7] [&_[data-bold]]:font-bold";

const line =
  "flex pe-4 ps-4 has-[[aria-hidden]]:ps-0 data-[line=highlighted]:bg-stone-ground data-[line=highlighted]:shadow-[inset_4px_0_0_var(--color-sign-ink)] data-[line=added]:bg-code-added data-[line=removed]:bg-code-removed";

const number =
  "me-3 w-11 shrink-0 border-e-2 border-disabled-fill pe-3 text-end text-code-comment tabular-nums select-none in-data-[line=added]:border-code-string in-data-[line=removed]:border-code-tag";

const sign =
  "ms-3 w-4 shrink-0 font-extrabold select-none in-data-[line=added]:text-code-string in-data-[line=removed]:text-code-tag";

const text = "whitespace-pre";

const screenReaderOnly = "sr-only select-none";

function CopyMark() {
  return (
    <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="5"
        y="5"
        width="9"
        height="9"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M2 11V3a1 1 0 0 1 1-1h8" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function DoneMark() {
  return (
    <svg className="size-4" viewBox="8 8 30 30" fill="none" aria-hidden="true">
      <path d="M14 23l6 6 11-12" stroke="currentColor" strokeWidth="4.5" />
    </svg>
  );
}

export function CodeBlock({
  className,
  classNames = {},
  ...properties
}: CodeBlockProperties) {
  return (
    <CodeBlockBehaviour
      {...properties}
      copyMark={<CopyMark />}
      copiedMark={<DoneMark />}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        header: mergeClasses(header, classNames.header),
        language: mergeClasses(language, classNames.language),
        changes: mergeClasses(changes, classNames.changes),
        added: mergeClasses(added, classNames.added),
        removed: mergeClasses(removed, classNames.removed),
        copy: mergeClasses(copy, classNames.copy),
        scroller: mergeClasses(scroller, classNames.scroller),
        code: mergeClasses(code, classNames.code),
        line: mergeClasses(line, classNames.line),
        number: mergeClasses(number, classNames.number),
        sign: mergeClasses(sign, classNames.sign),
        text: mergeClasses(text, classNames.text),
        screenReaderOnly: mergeClasses(
          screenReaderOnly,
          classNames.screenReaderOnly,
        ),
      }}
    />
  );
}
