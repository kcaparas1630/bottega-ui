import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useId,
} from "react";

export type TableHeaderKind = "title" | "value";

export type TableHeaderShape = {
  label: ReactNode;
  kind?: TableHeaderKind | undefined;
  numeric?: boolean | undefined;
};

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

type PlacedColumn = {
  label: ReactNode;
  place: ColumnPlace;
  numeric: boolean;
};

type TableShape = {
  columns: PlacedColumn[];
  classNames: TableClassNames;
  empty: ReactNode;
  inFoot: boolean;
};

const TableContext = createContext<TableShape>({
  columns: [],
  classNames: {},
  empty: undefined,
  inFoot: false,
});

function flag(on: boolean) {
  return on ? "" : undefined;
}

const CellIndexContext = createContext(0);

function placesOf(columns: TableHeaderShape[]): PlacedColumn[] {
  const title = Math.max(
    0,
    columns.findIndex((column) => column.kind === "title"),
  );
  const named = columns.findIndex((column) => column.kind === "value");
  const lastNumeric = columns.findLastIndex(
    (column) => column.numeric === true,
  );
  const value = named === -1 ? lastNumeric : named;

  return columns.map((column, index) => ({
    label: column.label,
    numeric: column.numeric === true,
    place:
      index === title
        ? ("title" as const)
        : index === value
          ? ("value" as const)
          : ("detail" as const),
  }));
}

export function readTableHeaders(
  children: ReactNode,
  head: unknown,
): TableHeaderShape[] {
  const headElement = Children.toArray(children).find(
    (child) => isValidElement(child) && child.type === head,
  );

  if (!isValidElement<{ children?: ReactNode }>(headElement)) {
    return [];
  }

  return Children.toArray(headElement.props.children).flatMap((column) =>
    isValidElement<TableHeaderShape & { children?: ReactNode }>(column)
      ? [
          {
            label: column.props.children,
            kind: column.props.kind,
            numeric: column.props.numeric,
          },
        ]
      : [],
  );
}

export type TableBehaviourProperties = {
  caption: ReactNode;
  description?: ReactNode;
  empty?: ReactNode;
  columns: TableHeaderShape[];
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

  return (
    <TableContext.Provider
      value={{ columns: placesOf(columns), classNames, empty, inFoot: false }}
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
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

export function TableHeaderRowBehaviour({
  children,
}: {
  children?: ReactNode;
}) {
  const { classNames } = useContext(TableContext);

  return (
    <thead role="rowgroup" className={classNames.head}>
      <tr role="row" className={classNames.headRow}>
        <IndexedChildren>{children}</IndexedChildren>
      </tr>
    </thead>
  );
}

export function TableHeaderBehaviour({ children }: { children?: ReactNode }) {
  const { classNames, columns } = useContext(TableContext);
  const index = useContext(CellIndexContext);

  return (
    <th
      role="columnheader"
      scope="col"
      className={classNames.column}
      data-numeric={flag(columns[index]?.numeric === true)}
    >
      {children}
    </th>
  );
}

function IndexedChildren({ children }: { children?: ReactNode }) {
  return Children.toArray(children).map((child, index) => (
    <CellIndexContext.Provider key={index} value={index}>
      {child}
    </CellIndexContext.Provider>
  ));
}

export function TableBodyBehaviour({ children }: { children?: ReactNode }) {
  const { classNames, columns, empty } = useContext(TableContext);
  const rows = Children.toArray(children);

  return (
    <tbody role="rowgroup" className={classNames.body}>
      {rows.length === 0 && empty !== undefined ? (
        <tr role="row" className={classNames.row}>
          <td
            role="cell"
            colSpan={Math.max(columns.length, 1)}
            className={classNames.empty}
          >
            {empty}
          </td>
        </tr>
      ) : (
        rows
      )}
    </tbody>
  );
}

export function TableFootBehaviour({ children }: { children?: ReactNode }) {
  const table = useContext(TableContext);

  return (
    <TableContext.Provider value={{ ...table, inFoot: true }}>
      <tfoot role="rowgroup" className={table.classNames.foot}>
        {children}
      </tfoot>
    </TableContext.Provider>
  );
}

export function TableRowBehaviour({ children }: { children?: ReactNode }) {
  const { classNames } = useContext(TableContext);

  return (
    <tr role="row" className={classNames.row}>
      <IndexedChildren>{children}</IndexedChildren>
    </tr>
  );
}

export function TableCellBehaviour({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string | undefined;
}) {
  const { classNames, columns, inFoot } = useContext(TableContext);
  const index = useContext(CellIndexContext);
  const column = columns[index];
  const place = column?.place ?? "detail";
  const label = (!inFoot || place === "detail") && (
    <span className={classNames.label} data-place={place}>
      {column?.label}{" "}
    </span>
  );

  return place === "title" ? (
    <th
      role="rowheader"
      scope="row"
      className={[classNames.cell, className].filter(Boolean).join(" ")}
      data-place={place}
    >
      {label}
      {children}
    </th>
  ) : (
    <td
      role="cell"
      className={[classNames.cell, className].filter(Boolean).join(" ")}
      data-place={place}
      data-numeric={flag(column?.numeric === true)}
      data-empty={flag(children === undefined)}
    >
      {label}
      {children}
    </td>
  );
}
