
"use client";

import React from "react";
import EmptyState from "./EmptyState";

export interface DataTableColumn<T> {
  key: string;
  title: string;
  className?: string;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];

  loading?: boolean;

  rowKey?: (row: T) => string | number;

  emptyMessage?: string;

  emptyComponent?: React.ReactNode;

  // Pagination facultative
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
}

export default function DataTable<T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  rowKey,
  emptyMessage = "Aucune donnée disponible.",
  emptyComponent,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  onPageChange,
}: DataTableProps<T>) {

  const showPagination = Boolean(onPageChange);

  const canGoPrevious = currentPage > 1;

  const canGoNext = currentPage < totalPages;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

      {/* ================================================== */}
      {/* TABLE */}
      {/* ================================================== */}

      <div className="overflow-x-auto">

        <table className="min-w-full">

          <thead className="bg-gray-50">

            <tr>

              {columns.map((column) => (

                <th
                  key={column.key}
                  className={`px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-600 ${column.className ?? ""}`}
                >
                  {column.title}
                </th>

              ))}

            </tr>

          </thead>

          <tbody className="divide-y divide-gray-100">

            {loading ? (

              <tr>

                <td
                  colSpan={columns.length}
                  className="py-10 text-center text-gray-500"
                >
                  Chargement...
                </td>

              </tr>

            ) : data.length === 0 ? (

              <tr>

                <td
                  colSpan={columns.length}
                  className="p-6 text-center"
                >

                  {emptyComponent ?? (
                    <EmptyState title={emptyMessage} />
                  )}

                </td>

              </tr>

            ) : (

              data.map((row, index) => (

                <tr
                  key={rowKey ? rowKey(row) : index}
                  className="transition-colors hover:bg-gray-50"
                >

                  {columns.map((column) => (

                    <td
                      key={column.key}
                      className={`px-6 py-4 text-center text-sm text-gray-700 ${column.className ?? ""}`}
                    >

                      {column.render
                        ? column.render(row)
                        : row[column.key]}

                    </td>

                  ))}

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      {/* ================================================== */}
      {/* PAGINATION */}
      {/* ================================================== */}

      {showPagination && (

        <div className="flex flex-col gap-3 border-t border-gray-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-sm text-gray-500">

            {totalItems} élément(s) au total

          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={!canGoPrevious || loading}
              onClick={() => onPageChange?.(currentPage - 1)}
              className="
                rounded-lg
                border
                border-gray-200
                px-3
                py-2
                text-sm
                transition
                hover:bg-gray-50
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >

              Précédent

            </button>

            <span className="px-2 text-sm text-gray-600">

              Page {currentPage} / {totalPages}

            </span>

            <button
              type="button"
              disabled={!canGoNext || loading}
              onClick={() => onPageChange?.(currentPage + 1)}
              className="
                rounded-lg
                border
                border-gray-200
                px-3
                py-2
                text-sm
                transition
                hover:bg-gray-50
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >

              Suivant

            </button>

          </div>

        </div>

      )}

    </div>
  );
}
