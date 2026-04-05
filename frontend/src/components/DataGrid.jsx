/**
 * Structured DataGrid with consistent styling and mobile-friendly horizontal scroll.
 * @param {Object} props
 * @param {{ key: string, label: string, render?: (value: any, row: any) => React.ReactNode, headerClassName?: string, className?: string }[]} props.columns
 * @param {any[]} props.data
 * @param {(row: any, index?: number) => string | number} [props.keyExtractor]
 * @param {string} [props.emptyMessage]
 * @param {(row: any) => void} [props.onRowClick]
 */

export function StatusPill({ status, variant = 'auto' }) {
  const isResolved =
    variant === 'resolved' ||
    (variant === 'auto' && (status === 'Resolved' || status === 'resolved' || status === 'free'));
  const isPending =
    variant === 'pending' ||
    (variant === 'auto' && (status === 'Open' || status === 'In Progress' || status === 'Pending' || status === 'occupied'));

  if (isResolved) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold bg-accent/12 text-accent border border-accent/20">
        <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden />
        {status === 'free' ? 'Available' : status}
      </span>
    );
  }
  if (isPending) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold bg-amber-500/12 text-amber-600 border border-amber-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden />
        {status === 'occupied' ? 'Occupied' : status === 'In Progress' ? 'In Progress' : 'Pending'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
      {status}
    </span>
  );
}

const DataGrid = ({
  columns,
  data,
  keyExtractor = (row, index) => row.id ?? index,
  emptyMessage = 'No data available yet',
  onRowClick,
}) => {
  return (
    /* Horizontal scroll container for mobile */
    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-softCard -mx-0.5">
      <table className="w-full min-w-[520px] border-collapse bg-white">
        <thead>
          <tr className="border-b border-slate-100">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-slate-500 bg-slate-50 ${col.headerClassName ?? ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {!data || data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-14 text-center">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-3xl opacity-30" aria-hidden>📭</span>
                  <p className="text-sm text-slate-500 font-medium">{emptyMessage}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={keyExtractor(row, index)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-slate-50 last:border-0 transition-colors duration-150 ${
                  onRowClick ? 'cursor-pointer hover:bg-accent/4' : 'hover:bg-slate-50/70'
                }`}
              >
                {columns.map((col) => {
                  const value = row[col.key];
                  const content = col.render ? col.render(value, row) : value;
                  return (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 text-sm text-slate-700 ${col.className ?? ''}`}
                    >
                      {content}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataGrid;
