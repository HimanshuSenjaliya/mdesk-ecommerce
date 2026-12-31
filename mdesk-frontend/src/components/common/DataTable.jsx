/**
 * columns: [{ key, label, render?(row) }]. actions?(row) renders buttons in a last column.
 * Shows `empty` text when there are no rows.
 */
export default function DataTable({
  columns,
  rows,
  empty = "Nothing here yet.",
  actions,
  className = "",
}) {
  const span = columns.length + (actions ? 1 : 0);
  return (
    <div className={`scroll ${className}`}>
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            {actions && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i}>
              {columns.map((c) => (
                <td key={c.key}>
                  {c.render ? c.render(row) : display(row[c.key])}
                </td>
              ))}
              {actions && <td className="actions">{actions(row)}</td>}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={span} className="empty">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
const display = (v) => (Array.isArray(v) ? v.join(", ") : (v ?? ""));
