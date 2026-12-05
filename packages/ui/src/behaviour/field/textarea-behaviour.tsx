"use client";

import { Field as BaseField } from "@base-ui/react/field";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { useFieldCondition } from "./field-context";

export type TextareaBehaviourProperties = ComponentProps<"textarea"> & {
  maxRows?: number | undefined;
  characterLimit?: number | undefined;
  countName?: ((length: number, limit: number) => string) | undefined;
  remainingName?: ((remaining: number) => string) | undefined;
  countClassName?: string | undefined;
};

const outOfSight: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
  border: 0,
};

const pauseBeforeAnnouncing = 700;

function englishCountName(length: number, limit: number) {
  return `${String(length)} of ${String(limit)}`;
}

function englishRemainingName(remaining: number) {
  if (remaining < 0) {
    return `${String(-remaining)} ${remaining === -1 ? "character" : "characters"} too many`;
  }

  return `${String(remaining)} ${remaining === 1 ? "character" : "characters"} left`;
}

const characters = new Intl.Segmenter();

function lengthOf(text: unknown) {
  if (typeof text !== "string") {
    return 0;
  }

  return Array.from(characters.segment(text)).length;
}

function isNearOrPast(remaining: number, limit: number) {
  return remaining <= Math.ceil(limit / 10);
}

function useCharacterCount(
  limit: number | undefined,
  value: unknown,
  defaultValue: unknown,
  remainingName: (remaining: number) => string,
) {
  const [length, setLength] = useState(() => lengthOf(value ?? defaultValue));
  const [announcement, setAnnouncement] = useState("");
  const [typed, setTyped] = useState(false);
  const [shownValue, setShownValue] = useState(value);

  if (value !== shownValue) {
    setShownValue(value);
    if (value !== undefined) {
      setLength(lengthOf(value));
    }
  }

  useEffect(() => {
    if (limit === undefined || !typed) {
      setAnnouncement("");

      return;
    }

    const remaining = limit - length;
    const pause = setTimeout(() => {
      setAnnouncement(
        isNearOrPast(remaining, limit) ? remainingName(remaining) : "",
      );
    }, pauseBeforeAnnouncing);

    return () => {
      clearTimeout(pause);
    };
  }, [length, limit, remainingName, typed]);

  function countTyped(text: string) {
    setLength(lengthOf(text));
    setTyped(true);
  }

  function countAfterReset(text: string) {
    setLength(lengthOf(text));
    setTyped(false);
  }

  return { length, announcement, countTyped, countAfterReset };
}

function pixelsOf(value: string) {
  return Number.parseFloat(value) || 0;
}

function fitToText(
  textarea: HTMLTextAreaElement,
  rows: number,
  maxRows: number,
) {
  const style = getComputedStyle(textarea);
  const lineHeight = pixelsOf(style.lineHeight);
  const frame =
    pixelsOf(style.paddingTop) +
    pixelsOf(style.paddingBottom) +
    pixelsOf(style.borderTopWidth) +
    pixelsOf(style.borderBottomWidth);
  const fewest = lineHeight * rows + frame;
  const most = lineHeight * Math.max(rows, maxRows) + frame;

  textarea.style.height = `${String(fewest)}px`;

  const needed =
    textarea.scrollHeight +
    pixelsOf(style.borderTopWidth) +
    pixelsOf(style.borderBottomWidth);

  textarea.style.height = `${String(Math.min(Math.max(needed, fewest), most))}px`;
}

export function TextareaBehaviour({
  rows = 3,
  maxRows = 8,
  onInput,
  ref,
  characterLimit,
  countName = englishCountName,
  remainingName = englishRemainingName,
  countClassName,
  ...properties
}: TextareaBehaviourProperties) {
  const { invalid, disabled } = useFieldCondition();
  const { length, announcement, countTyped, countAfterReset } =
    useCharacterCount(
      characterLimit,
      properties.value,
      properties.defaultValue,
      remainingName,
    );
  const textareaReference = useRef<HTMLTextAreaElement>(null);

  const fit = useCallback(() => {
    const textarea = textareaReference.current;
    if (textarea) {
      fitToText(textarea, rows, maxRows);
    }
  }, [rows, maxRows]);

  useLayoutEffect(() => {
    fit();
  }, [fit, properties.value]);

  useEffect(() => {
    const form = textareaReference.current?.form;
    if (!form) {
      return;
    }

    let pendingFrame = 0;
    function settleAfterReset() {
      pendingFrame = requestAnimationFrame(() => {
        const textarea = textareaReference.current;
        if (textarea) {
          fit();
          countAfterReset(textarea.value);
        }
      });
    }

    form.addEventListener("reset", settleAfterReset);

    return () => {
      cancelAnimationFrame(pendingFrame);
      form.removeEventListener("reset", settleAfterReset);
    };
  });

  useLayoutEffect(() => {
    const textarea = textareaReference.current;
    if (!textarea) {
      return;
    }

    let width = textarea.getBoundingClientRect().width;
    const observer = new ResizeObserver(() => {
      const newWidth = textarea.getBoundingClientRect().width;
      if (newWidth !== width) {
        width = newWidth;
        fit();
      }
    });

    observer.observe(textarea);

    return () => {
      observer.disconnect();
    };
  }, [fit]);

  return (
    <>
      <BaseField.Control
        render={
          <textarea
            {...properties}
            ref={(textarea) => {
              textareaReference.current = textarea;
              if (typeof ref === "function") {
                ref(textarea);
              } else if (ref) {
                ref.current = textarea;
              }
            }}
            rows={rows}
            onInput={(event) => {
              fit();
              countTyped(event.currentTarget.value);
              onInput?.(event);
            }}
            data-invalid={invalid ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
          />
        }
      />
      {characterLimit !== undefined && (
        <>
          <BaseField.Description
            className={countClassName}
            data-over-limit={length > characterLimit ? "" : undefined}
          >
            {countName(length, characterLimit)}
          </BaseField.Description>
          <span style={outOfSight} role="status">
            {announcement}
          </span>
        </>
      )}
    </>
  );
}
