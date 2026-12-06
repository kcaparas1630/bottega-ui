import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useId,
} from "react";

export type TableColumnRole = "title" | "value";

export type TableColumnShape = {
  label: ReactNode;
  role?: TableColumnRole | undefined;
  numeric?: boolean | undefined;
  oneLine?: boolean | undefined;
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

type TableSetting = {
  columns: {
    label: ReactNode;
    place: ColumnPlace;
    numeric: boolean;
    oneLine: boolean;
  }[];
  classNames: TableClassNames;
  empty: ReactNode;
};

const TableContext = createContext<TableSetting>({
  columns: [],
  classNames: {},
  empty: undefined,
});

const CellIndexContext = createContext(0);

function placesOf(columns: TableColumnShape[]) {
  const title = Math.max(
    0,
    columns.findIndex((column) => column.role === "title"),
  );
  const named = columns.findIndex((column) => column.role === "value");
  const lastNumeric = columns.findLastIndex(
    (column) => column.numeric === true,
  );
  const value = named === -1 ? lastNumeric : named;

  return columns.map((column, index) => ({
    label: column.label,
    numeric: column.numeric === true,
    oneLine: column.oneLine === true,
    place:
      index === title
        ? ("title" as const)
        : index === value
          ? ("value" as const)
          : ("detail" as const),
  }));
}

export function readTableColumns(
  children: ReactNode,
  head: unknown,
): TableColumnShape[] {
  const headElement = Children.toArray(children).find(
    (child) => isValidElement(child) && child.type === head,
  );

  if (!isValidElement<{ children?: ReactNode }>(headElement)) {
    return [];
  }

  return Children.toArray(headElement.props.children).flatMap((column) =>
    isValidElement<TableColumnShape & { children?: ReactNode }>(column)
      ? [
          {
            label: column.props.children,
            role: column.props.role,
            numeric: column.props.numeric,
            oneLine: column.props.oneLine,
          },
        ]
      : [],
  );
}

export type TableBehaviourProperties = {
  caption: ReactNode;
  description?: ReactNode;
  empty?: ReactNode;
  columns: TableColumnShape[];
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

  return (
    <TableContext.Provider
      value={{ columns: placesOf(columns), classNames, empty }}
    >
      <div className={classNames.root}>
        <table
          role="table"
          aria-labelledby={captionId}
          className={classNames.table}
        >
          <caption id={captionId} className={classNames.caption}>
            {caption}
            {description !== undefined && (
              <span className={classNames.description}>{description}</span>
            )}
          </caption>
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

export function TableHeadBehaviour({ children }: { children?: ReactNode }) {
  const { classNames } = useContext(TableContext);

  return (
    <thead role="rowgroup" className={classNames.head}>
      <tr role="row" className={classNames.headRow}>
        <TableColumnsBehaviour>{children}</TableColumnsBehaviour>
      </tr>
    </thead>
  );
}

export function TableColumnBehaviour({ children }: { children?: ReactNode }) {
  const { classNames, columns } = useContext(TableContext);
  const index = useContext(CellIndexContext);

  return (
    <th
      role="columnheader"
      scope="col"
      className={classNames.column}
      data-numeric={columns[index]?.numeric === true ? "" : undefined}
    >
      {children}
    </th>
  );
}

export function TableColumnsBehaviour({ children }: { children?: ReactNode }) {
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
  const { classNames } = useContext(TableContext);

  return (
    <tfoot role="rowgroup" className={classNames.foot}>
      {children}
    </tfoot>
  );
}

export function TableRowBehaviour({ children }: { children?: ReactNode }) {
  const { classNames } = useContext(TableContext);

  return (
    <tr role="row" className={classNames.row}>
      <TableColumnsBehaviour>{children}</TableColumnsBehaviour>
    </tr>
  );
}

export function TableCellBehaviour({ children }: { children?: ReactNode }) {
  const { classNames, columns } = useContext(TableContext);
  const index = useContext(CellIndexContext);
  const column = columns[index];
  const place = column?.place ?? "detail";
  const label = (
    <span className={classNames.label} data-place={place}>
      {column?.label}{" "}
    </span>
  );

  return place === "title" ? (
    <th
      role="rowheader"
      scope="row"
      className={classNames.cell}
      data-place={place}
    >
      {label}
      {children}
    </th>
  ) : (
    <td
      role="cell"
      className={classNames.cell}
      data-place={place}
      data-numeric={column?.numeric === true ? "" : undefined}
      data-one-line={column?.oneLine === true ? "" : undefined}
      data-empty={children === undefined ? "" : undefined}
    >
      {label}
      {children}
    </td>
  );
}
