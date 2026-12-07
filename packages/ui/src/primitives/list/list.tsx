"use client";

import { mergeClasses } from "bottega-ui/tokens";
import {
  Children,
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from "react";

export type ListProperties = {
  label: string;
  empty: ReactNode;
  selectedName?: string | undefined;
  children?: ReactNode;
  className?: string | undefined;
};

export type ListRowProperties = {
  title: ReactNode;
  detail?: ReactNode;
  value?: ReactNode;
  action?: ReactNode;
  selected?: boolean | undefined;
  className?: string | undefined;
};

const list =
  "grid border-t-2 border-disabled-fill font-house text-sign-ink has-data-selected:*:pl-10";

const emptyMessage =
  "border-y-2 border-disabled-fill py-4 text-body-large leading-snug font-medium text-timetable-grey";

const row =
  "relative flex min-h-16 items-center gap-3 border-b-2 border-disabled-fill px-3 py-3 data-selected:bg-stone-ground";

const doneMark =
  "absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-sign-ink";

const text = "grid min-w-0 flex-1 gap-0.5";

const title = "text-body-large leading-snug font-bold break-words";

const detail = "text-sm leading-5 font-medium break-words text-timetable-grey";

const value = "shrink-0 text-body-large leading-snug font-bold tabular-nums";

const action = "shrink-0";

function DoneMark() {
  return (
    <svg
      className={doneMark}
      viewBox="8 8 30 30"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 23l6 6 11-12"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SelectedNameContext = createContext("Selected");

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

function isShown(content: ReactNode) {
  return (
    content !== undefined &&
    content !== null &&
    content !== false &&
    content !== ""
  );
}

export function List({
  label,
  empty,
  selectedName = "Selected",
  children,
  className,
}: ListProperties) {
  if (Children.toArray(children).length === 0) {
    return <p className={mergeClasses(emptyMessage, className)}>{empty}</p>;
  }

  return (
    <SelectedNameContext value={selectedName}>
      <ul className={mergeClasses(list, className)} aria-label={label}>
        {children}
      </ul>
    </SelectedNameContext>
  );
}

export function ListRow({
  title: rowTitle,
  detail: rowDetail,
  value: rowValue,
  action: rowAction,
  selected = false,
  className,
}: ListRowProperties) {
  const selectedName = useContext(SelectedNameContext);

  return (
    <li
      className={mergeClasses(row, className)}
      data-selected={selected ? "" : undefined}
    >
      {selected && <DoneMark />}
      {selected && <span style={outOfSight}>{selectedName}, </span>}
      <span className={text}>
        <span className={title}>{rowTitle}</span>
        {isShown(rowDetail) && <span className={detail}>{rowDetail}</span>}
      </span>
      {isShown(rowValue) && <span className={value}>{rowValue}</span>}
      {isShown(rowAction) && <span className={action}>{rowAction}</span>}
    </li>
  );
}
