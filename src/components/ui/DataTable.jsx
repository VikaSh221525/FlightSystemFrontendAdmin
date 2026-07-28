import { Loader2 } from "lucide-react";
import EmptyState from "./EmptyState";

/**
 * columns: [{ key, header, render?: (row) => JSX, className? }]
 */
const DataTable = ({ columns, data = [], loading, emptyMessage, footer }) => (
  <div className="overflow-x-auto">
    <table className="table table-sm w-full">
      <thead>
        <tr className="bg-base-200 text-base-content/60 text-xs uppercase tracking-wider">
          {columns.map((col) => (
            <th key={col.key} className={col.className}>{col.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <tr>
            <td colSpan={columns.length} className="py-16 text-center">
              <Loader2 size={24} className="animate-spin text-primary mx-auto" />
            </td>
          </tr>
        ) : data.length === 0 ? (
          <tr>
            <td colSpan={columns.length}>
              <EmptyState message={emptyMessage} />
            </td>
          </tr>
        ) : (
          data.map((row, i) => (
            <tr key={row.id || row.userId || row.airlineId || row.paymentId || row.bookingId || row.scheduleId || row.discountId || i}
                className="hover:bg-base-200/50 transition-colors border-b border-base-200">
              {columns.map((col) => (
                <td key={col.key} className={`py-3 ${col.className || ""}`}>
                  {col.render ? col.render(row) : row[col.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
    {footer && <div className="mt-4">{footer}</div>}
  </div>
);

export default DataTable;
