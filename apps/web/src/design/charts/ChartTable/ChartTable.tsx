interface ChartTableProps {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

/**
 * The table twin of a chart: the same values without colour, hover or a pointer. Columns after the
 * first are numbers, so they align right in tabular figures.
 */
export const ChartTable = ({ caption, columns, rows }: ChartTableProps) => (
  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll region must be reachable by keyboard
  <div tabIndex={0} className="max-h-80 overflow-auto rounded-lg focus-visible:outline-2">
    <table className="w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="bg-surface-1 sticky top-0">
        <tr className="border-border text-content-muted border-b text-left text-xs">
          {columns.map((column, index) => (
            <th
              key={column}
              scope="col"
              className={index === 0 ? 'py-2 pr-3 font-medium' : 'py-2 pl-3 text-right font-medium'}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex} className="border-border border-b last:border-b-0">
            {row.map((cell, index) =>
              index === 0 ? (
                <th key={index} scope="row" className="py-2 pr-3 text-left font-normal">
                  {cell}
                </th>
              ) : (
                <td key={index} className="py-2 pl-3 text-right tabular-nums">
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
