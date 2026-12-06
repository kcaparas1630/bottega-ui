"use client";

import {
  type CodeLanguage,
  type HighlightedLine,
  plainLines,
} from "bottega-ui/behaviour";
import { useEffect, useState } from "react";
import { highlightCode } from "./highlight-code";

export function useHighlightedCode(code: string, language?: CodeLanguage) {
  const [highlighted, setHighlighted] = useState<
    | {
        code: string;
        language?: CodeLanguage | undefined;
        lines: HighlightedLine[];
      }
    | undefined
  >(undefined);

  useEffect(() => {
    let current = true;

    highlightCode(code, language).then(
      (lines) => {
        if (current) {
          setHighlighted({ code, language, lines });
        }
      },
      () => {
        if (current) {
          setHighlighted({ code, language, lines: plainLines(code) });
        }
      },
    );

    return () => {
      current = false;
    };
  }, [code, language]);

  return highlighted?.code === code && highlighted.language === language
    ? highlighted.lines
    : undefined;
}
