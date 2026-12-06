import {
  readTableHeaders,
  TableBehaviour,
  TableBodyBehaviour,
  TableCellBehaviour,
  TableHeaderBehaviour,
  type TableClassNames,
  type TableHeaderKind,
  TableFootBehaviour,
  TableHeaderRowBehaviour,
  TableRowBehaviour,
} from "bottega-ui/behaviour";
import { mergeClasses } from "bottega-ui/tokens";
import type { ReactNode } from "react";

export type TableProperties = {
  caption: ReactNode;
  description?: ReactNode;
  empty?: ReactNode;
  children?: ReactNode;
  className?: string | undefined;
  classNames?: TableClassNames | undefined;
};

export type TableHeaderProperties = {
  children?: ReactNode;
  kind?: TableHeaderKind | undefined;
  numeric?: boolean | undefined;
};

export type TableCellProperties = {
  children?: ReactNode;
  className?: string | undefined;
};

export type TablePartProperties = { children?: ReactNode };

const root =
  "@container/table min-w-0 overflow-hidden rounded-panel border-2 border-sign-ink bg-panel-white font-house text-sign-ink";

const table =
  "w-full border-collapse text-base leading-snug @max-[40rem]/table:block";

const caption =
  "px-4 pt-4 pb-3 text-start text-lg leading-tight font-extrabold @max-[40rem]/table:block";

const description = "mt-1 block text-sm font-medium text-timetable-grey";

const head = "@max-[40rem]/table:hidden";

const column =
  "border-y-2 border-sign-ink bg-stone-ground px-4 py-2.5 text-start text-sm font-bold whitespace-nowrap data-numeric:text-end";

const body =
  "@max-[40rem]/table:block @max-[40rem]/table:border-t-2 @max-[40rem]/table:border-sign-ink";

const foot =
  "border-t-2 border-sign-ink font-extrabold @max-[40rem]/table:block";

const row =
  "border-b-2 border-disabled-fill last:border-b-0 @max-[40rem]/table:grid @max-[40rem]/table:grid-cols-[minmax(0,1fr)_auto] @max-[40rem]/table:gap-x-3 @max-[40rem]/table:gap-y-1.5 @max-[40rem]/table:px-4 @max-[40rem]/table:py-3.5";

const cell =
  "px-4 py-3 text-start align-top data-[place=title]:font-bold data-numeric:text-end data-numeric:whitespace-nowrap data-numeric:tabular-nums @max-[40rem]/table:p-0 @max-[40rem]/table:data-[place=title]:col-start-1 @max-[40rem]/table:data-[place=title]:row-start-1 @max-[40rem]/table:data-[place=title]:text-[17px] @max-[40rem]/table:data-[place=value]:col-start-2 @max-[40rem]/table:data-[place=value]:row-start-1 @max-[40rem]/table:data-[place=value]:text-[17px] @max-[40rem]/table:data-[place=value]:font-bold @max-[40rem]/table:data-[place=detail]:col-span-2 @max-[40rem]/table:data-[place=detail]:grid @max-[40rem]/table:data-[place=detail]:grid-cols-[minmax(4.5rem,auto)_1fr] @max-[40rem]/table:data-[place=detail]:gap-x-3.5 @max-[40rem]/table:data-[place=detail]:text-start @max-[40rem]/table:data-[place=detail]:text-[15px] @max-[40rem]/table:data-empty:hidden!";

const label =
  "hidden @max-[40rem]/table:inline @max-[40rem]/table:data-[place=detail]:text-timetable-grey @max-[40rem]/table:not-data-[place=detail]:sr-only";

const empty =
  "px-4 py-7 text-center text-timetable-grey @max-[40rem]/table:block";

export function Table({
  caption: captionText,
  description: descriptionText,
  empty: emptyText,
  children,
  className,
  classNames = {},
}: TableProperties) {
  return (
    <TableBehaviour
      caption={captionText}
      description={descriptionText}
      empty={emptyText}
      columns={readTableHeaders(children, TableHeaderRow)}
      classNames={{
        root: mergeClasses(root, className, classNames.root),
        table: mergeClasses(table, classNames.table),
        caption: mergeClasses(caption, classNames.caption),
        description: mergeClasses(description, classNames.description),
        head: mergeClasses(head, classNames.head),
        headRow: classNames.headRow,
        column: mergeClasses(column, classNames.column),
        body: mergeClasses(body, classNames.body),
        foot: mergeClasses(foot, classNames.foot),
        row: mergeClasses(row, classNames.row),
        cell: mergeClasses(cell, classNames.cell),
        label: mergeClasses(label, classNames.label),
        empty: mergeClasses(empty, classNames.empty),
      }}
    >
      {children}
    </TableBehaviour>
  );
}

export function TableHeaderRow({ children }: TablePartProperties) {
  return <TableHeaderRowBehaviour>{children}</TableHeaderRowBehaviour>;
}

export function TableHeader({ children }: TableHeaderProperties) {
  return <TableHeaderBehaviour>{children}</TableHeaderBehaviour>;
}

export function TableBody({ children }: TablePartProperties) {
  return <TableBodyBehaviour>{children}</TableBodyBehaviour>;
}

export function TableFoot({ children }: TablePartProperties) {
  return <TableFootBehaviour>{children}</TableFootBehaviour>;
}

export function TableRow({ children }: TablePartProperties) {
  return <TableRowBehaviour>{children}</TableRowBehaviour>;
}

export function TableCell({ children, className }: TableCellProperties) {
  return (
    <TableCellBehaviour className={className}>{children}</TableCellBehaviour>
  );
}
