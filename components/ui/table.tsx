import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => ReactNode;
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  rowClassName?: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  loading?: boolean;
  className?: string;
}

function Table<T>({
  columns,
  data,
  keyExtractor,
  rowClassName,
  onRowClick,
  emptyMessage = "No data available",
  loading = false,
  className,
}: TableProps<T>) {
  if (loading) {
    return (
      <div className={cn("rounded-lg border border-outline-variant bg-surface-container overflow-hidden", className)}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-outline-variant/50">
                {columns.map((col) => (
                  <th key={col.key} className={cn("px-4 py-3 text-left text-label-medium text-on-surface-variant", col.className)}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-outline-variant">
                  {columns.map((col) => (
                    <td key={col.key} className={cn("px-4 py-3 text-body-medium text-on-surface", col.className)}>
                      <div className="h-4 w-3/4 bg-outline-variant animate-pulse rounded" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn("rounded-lg border border-outline-variant bg-surface-container p-12 text-center", className)}>
        <p className="text-body-medium text-on-surface-variant">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("rounded-lg border border-outline-variant bg-surface-container overflow-hidden", className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-outline-variant bg-outline-variant/50 sticky top-0">
              {columns.map((col) => (
                <th key={col.key} className={cn("px-4 py-3 text-left text-label-medium text-on-surface-variant", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className={cn(
                  "border-b border-outline-variant transition-colors",
                  "last:border-b-0",
                  onRowClick && "cursor-pointer hover:bg-outline-variant/50",
                  rowClassName?.(row)
                )}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-4 py-3 text-body-medium text-on-surface", col.className)}>
                    {col.render ? col.render(row) : String(row[col.key as keyof T] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

Table.displayName = "Table";

export { Table };