"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ButtonBehaviour } from "../button";
import { useOverflowEdges } from "../overflow-edges/overflow-edges";
import {
  type CodeLanguage,
  codeLanguageNames,
  type HighlightedLine,
  plainLines,
} from "./code-language";

const lineMarks: Record<
  CodeLineState,
  { sign: string; spoken: "added" | "removed" | undefined }
> = {
  added: { sign: "+", spoken: "added" },
  removed: { sign: "−", spoken: "removed" },
  highlighted: { sign: "", spoken: undefined },
  plain: { sign: "", spoken: undefined },
};

export type CodeLineState = "added" | "removed" | "highlighted" | "plain";

export type CodeBlockClassNames = {
  root?: string | undefined;
  header?: string | undefined;
  language?: string | undefined;
  changes?: string | undefined;
  added?: string | undefined;
  removed?: string | undefined;
  copy?: string | undefined;
  scroller?: string | undefined;
  code?: string | undefined;
  line?: string | undefined;
  number?: string | undefined;
  sign?: string | undefined;
  text?: string | undefined;
  screenReaderOnly?: string | undefined;
};

export type CodeBlockBehaviourProperties = {
  code: string;
  language?: CodeLanguage | undefined;
  colouredLines?: HighlightedLine[] | undefined;
  lineNumbers?: boolean | undefined;
  startLine?: number | undefined;
  highlightedLines?: number[] | undefined;
  addedLines?: number[] | undefined;
  removedLines?: number[] | undefined;
  changes?: { added: number; removed: number } | undefined;
  copyName?: string | undefined;
  copiedName?: string | undefined;
  copiedMessage?: string | undefined;
  failedMessage?: string | undefined;
  failedName?: string | undefined;
  addedName?: string | undefined;
  removedName?: string | undefined;
  codeName?: ((language: string | undefined) => string) | undefined;
  changesName?: ((added: number, removed: number) => string) | undefined;
  copyMark?: ReactNode;
  copiedMark?: ReactNode;
  classNames?: CodeBlockClassNames | undefined;
};

const copiedFor = 2000;

function nameOfCode(language: string | undefined) {
  return language === undefined ? "Code" : `${language} code`;
}

function nameOfChanges(added: number, removed: number) {
  return `${String(added)} ${added === 1 ? "line" : "lines"} added, ${String(removed)} removed`;
}

function stateOf(
  position: number,
  marks: { added: Set<number>; removed: Set<number>; highlighted: Set<number> },
): CodeLineState {
  if (marks.added.has(position)) {
    return "added";
  }

  if (marks.removed.has(position)) {
    return "removed";
  }

  return marks.highlighted.has(position) ? "highlighted" : "plain";
}

function useCopy(code: string) {
  const [copied, setCopied] = useState<"copied" | "failed" | undefined>(
    undefined,
  );
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(reset.current);
    },
    [],
  );

  const copy = async () => {
    const outcome = await Promise.resolve()
      .then(() => navigator.clipboard.writeText(code))
      .then(
        () => "copied" as const,
        () => "failed" as const,
      );

    setCopied(outcome);
    clearTimeout(reset.current);
    reset.current = setTimeout(() => {
      setCopied(undefined);
    }, copiedFor);
  };

  return { copied, copy };
}

export function CodeBlockBehaviour({
  code,
  language,
  colouredLines,
  lineNumbers = false,
  startLine = 1,
  highlightedLines = [],
  addedLines = [],
  removedLines = [],
  changes,
  copyName = "Copy",
  copiedName = "Copied",
  copiedMessage = "Copied to the clipboard",
  failedMessage = "Could not copy. Select the code and copy it instead",
  failedName = "Not copied",
  addedName = "Added",
  removedName = "Removed",
  codeName = nameOfCode,
  changesName = nameOfChanges,
  copyMark,
  copiedMark,
  classNames = {},
}: CodeBlockBehaviourProperties) {
  const scroller = useRef<HTMLDivElement>(null);
  const overflow = useOverflowEdges(scroller);
  const { copied, copy } = useCopy(code);
  const languageName =
    language === undefined ? undefined : codeLanguageNames[language];
  const lines = colouredLines ?? plainLines(code);
  const marks = {
    added: new Set(addedLines),
    removed: new Set(removedLines),
    highlighted: new Set(highlightedLines),
  };
  const counted = changes ?? {
    added: addedLines.length,
    removed: removedLines.length,
  };
  const showsChanges = counted.added > 0 || counted.removed > 0;
  const showsSigns = addedLines.length > 0 || removedLines.length > 0;

  return (
    <div className={classNames.root}>
      <div className={classNames.header}>
        <span className={classNames.language}>{languageName}</span>
        {showsChanges && (
          <span className={classNames.changes}>
            <span aria-hidden="true" className={classNames.added}>
              +{counted.added}
            </span>
            <span aria-hidden="true" className={classNames.removed}>
              −{counted.removed}
            </span>
            <span className={classNames.screenReaderOnly}>
              {changesName(counted.added, counted.removed)}
            </span>
          </span>
        )}
        <ButtonBehaviour
          type="button"
          className={classNames.copy}
          data-copied={copied === "copied" ? "" : undefined}
          data-failed={copied === "failed" ? "" : undefined}
          onClick={() => {
            void copy();
          }}
        >
          {copied === "copied" ? copiedMark : copyMark}
          {copied === "copied"
            ? copiedName
            : copied === "failed"
              ? failedName
              : copyName}
        </ButtonBehaviour>
      </div>
      <div
        ref={scroller}
        role="group"
        aria-label={codeName(languageName)}
        tabIndex={0}
        dir="ltr"
        className={classNames.scroller}
        data-continues-start={overflow.start ? "" : undefined}
        data-continues-end={overflow.end ? "" : undefined}
      >
        <pre className={classNames.code}>
          <code>
            {lines.map((tokens, index) => {
              const state = stateOf(index + 1, marks);

              return (
                <span key={index} data-line={state} className={classNames.line}>
                  {lineNumbers && (
                    <span aria-hidden="true" className={classNames.number}>
                      {startLine + index}
                    </span>
                  )}
                  {showsSigns && (
                    <span aria-hidden="true" className={classNames.sign}>
                      {lineMarks[state].sign}
                    </span>
                  )}
                  <span className={classNames.text}>
                    {lineMarks[state].spoken !== undefined && (
                      <span className={classNames.screenReaderOnly}>
                        {lineMarks[state].spoken === "added"
                          ? addedName
                          : removedName}
                        :{" "}
                      </span>
                    )}
                    {tokens.map((token, place) => (
                      <span
                        key={place}
                        style={{ color: token.color }}
                        data-bold={token.bold === true ? "" : undefined}
                      >
                        {token.content}
                      </span>
                    ))}
                    {tokens.every((token) => token.content === "") && "​"}
                  </span>
                </span>
              );
            })}
          </code>
        </pre>
      </div>
      <span role="status" className={classNames.screenReaderOnly}>
        {copied === "copied" && copiedMessage}
        {copied === "failed" && failedMessage}
      </span>
    </div>
  );
}
