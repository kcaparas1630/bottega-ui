"use client";

import type { CodeLanguage, HighlightedLine } from "bottega-ui/behaviour";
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

    void highlightCode(code, language).then((lines) => {
      if (current) {
        setHighlighted({ code, language, lines });
      }
    });

    return () => {
      current = false;
    };
  }, [code, language]);

  return highlighted?.code === code && highlighted.language === language
    ? highlighted.lines
    : undefined;
}
