"use client";

import { type RefObject, useEffect, useState } from "react";

export type OverflowEdges = { start: boolean; end: boolean };

export function useOverflowEdges(scroller: RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState<OverflowEdges>({
    start: false,
    end: false,
  });

  useEffect(() => {
    const row = scroller.current;

    if (row === null) {
      return;
    }

    const measure = () => {
      const scrolled = Math.abs(row.scrollLeft);
      const room = row.scrollWidth - row.clientWidth;

      setEdges({ start: scrolled > 1, end: room - scrolled > 1 });
    };

    const resizes = new ResizeObserver(measure);

    measure();
    row.addEventListener("scroll", measure, { passive: true });
    resizes.observe(row);

    return () => {
      row.removeEventListener("scroll", measure);
      resizes.disconnect();
    };
  }, [scroller]);

  return edges;
}
