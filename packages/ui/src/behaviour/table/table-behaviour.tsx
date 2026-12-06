"use client";

import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useId,
} from "react";

export type TableColumn = {
  id: string;
  label: ReactNode;
  numeric?: boolean | undefined;
  className?: string | undefined;
};

export type TableCells = Record<string, ReactNode>;

export type TableClassNames = {
  root?: string | undefined;
  table?: string | undefined;
  caption?: string | undefined;
  description?: string | undefined;
  head?: string | undefined;
  headRow?: string | undefined;
  column?: string | undefined;
  body?: string | undefined;
  foot?: string | undefined;
  row?: string | undefined;
  cell?: string | undefined;
  label?: string | undefined;
  empty?: string | undefined;
};

type ColumnPlace = "title" | "value" | "detail";

type PlacedColumn = TableColumn & { place: ColumnPlace };

type TableShape = {
  columns: PlacedColumn[];
  classNames: TableClassNames;
  empty: ReactNode;
  inFooter: boolean;
};

const TableContext = createContext<TableShape>({
  columns: [],
  classNames: {},
  empty: undefined,
  inFooter: false,
});

function flag(on: boolean) {
  return on ? "" : undefined;
}

function joinClasses(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

function placesOf(columns: TableColumn[]): PlacedColumn[] {
  const value = columns.findLastIndex((column) => column.numeric === true);

  return columns.map((column, index) => ({
    ...column,
    place: index === 0 ? "title" : index === value ? "value" : "detail",
  }));
}

export type TableBehaviourProperties = {
  caption: ReactNode;
  description?: ReactNode;
  empty?: ReactNode;
  columns: TableColumn[];
  children?: ReactNode;
  classNames?: TableClassNames | undefined;
};

export function TableBehaviour({
  caption,
  description,
  empty,
  columns,
  children,
  classNames = {},
}: TableBehaviourProperties) {
  const captionId = useId();
  const descriptionId = useId();
  const placed = placesOf(columns);

  return (
    <TableContext.Provider
      value={{ columns: placed, classNames, empty, inFooter: false }}
    >
      <div className={classNames.root}>
        <table
          role="table"
          aria-labelledby={captionId}
          aria-describedby={
            description === undefined ? undefined : descriptionId
          }
          className={classNames.table}
        >
          <caption className={classNames.caption}>
            <span id={captionId}>{caption}</span>
            {description !== undefined && (
              <span id={descriptionId} className={classNames.description}>
                {description}
              </span>
            )}
          </caption>
          <thead role="rowgroup" className={classNames.head}>
            <tr role="row" className={classNames.headRow}>
              {placed.map((column) => (
                <th
                  key={column.id}
                  role="columnheader"
                  scope="col"
                  className={classNames.column}
                  data-numeric={flag(column.numeric === true)}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

export function TableBodyBehaviour({ children }: { children?: ReactNode }) {
  const { classNames, columns, empty } = useContext(TableContext);
  const hasRows = Children.toArray(children).length > 0;

  return (
    <tbody role="rowgroup" className={classNames.body}>
      {hasRows || empty === undefined ? (
        children
      ) : (
        <tr role="row" className={classNames.row}>
          <td
            role="cell"
            colSpan={Math.max(columns.length, 1)}
            className={classNames.empty}
          >
            {empty}
          </td>
        </tr>
      )}
    </tbody>
  );
}

export function TableFooterBehaviour({ children }: { children?: ReactNode }) {
  const table = useContext(TableContext);

  return (
    <TableContext.Provider value={{ ...table, inFooter: true }}>
      <tfoot role="rowgroup" className={table.classNames.foot}>
        {children}
      </tfoot>
    </TableContext.Provider>
  );
}

function warnOfUnknownColumns(cells: TableCells, columns: PlacedColumn[]) {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  const known = new Set(columns.map((column) => column.id));
  const unknown = Object.keys(cells).filter((id) => !known.has(id));

  if (unknown.length > 0) {
    console.warn(
      `TableRow has cells for columns the table does not have: ${unknown.join(", ")}.`,
    );
  }
}

export function TableRowBehaviour({ cells }: { cells: TableCells }) {
  const { classNames, columns, inFooter } = useContext(TableContext);

  warnOfUnknownColumns(cells, columns);

  return (
    <tr role="row" className={classNames.row}>
      {columns.map((column) => {
        const content = cells[column.id];
        const label = (!inFooter || column.place === "detail") && (
          <span className={classNames.label} data-place={column.place}>
            {column.label}{" "}
          </span>
        );
        const shared = {
          className: joinClasses(classNames.cell, column.className),
          "data-place": column.place,
        };

        return column.place === "title" ? (
          <th key={column.id} role="rowheader" scope="row" {...shared}>
            {label}
            {content}
          </th>
        ) : (
          <td
            key={column.id}
            role="cell"
            {...shared}
            data-numeric={flag(column.numeric === true)}
            data-empty={flag(content === undefined || content === null)}
          >
            {label}
            {content}
          </td>
        );
      })}
    </tr>
  );
}
