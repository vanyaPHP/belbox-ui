"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ChevronLeft, ChevronRight, FilterX, Inbox, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
}

interface ListViewProps<T> {
  columns: Column<T>[];
  data: Paginated<T> | undefined;
  rowKey: (row: T) => string;
  rowHref?: (row: T) => string;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  fetching?: boolean;
  error?: Error | null;
  onRefresh: () => void;
  search?: { value: string; onChange: (value: string) => void; placeholder: string };
  filters?: React.ReactNode;
  onClearFilters?: () => void;
  toolbar?: React.ReactNode;
  page: number;
  onPageChange: (page: number) => void;
  empty: { title: string; description?: string };
}

function DebouncedSearch({ value, onChange, placeholder }: NonNullable<ListViewProps<unknown>["search"]>) {
  const [draft, setDraft] = useState(value);
  const [committed, setCommitted] = useState(value);
  if (committed !== value) {
    setCommitted(value);
    setDraft(value);
  }
  const commit = useEffectEvent((next: string) => onChange(next));

  useEffect(() => {
    if (draft === value) return;
    const timer = setTimeout(() => commit(draft), 400);
    return () => clearTimeout(timer);
  }, [draft, value]);

  return (
    <div className="relative w-full sm:w-80">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-gray-300 bg-gray-50 pr-3 pl-10 text-sm text-gray-900 transition-colors outline-none placeholder:text-gray-400 hover:border-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-gray-600 dark:bg-gray-700/40 dark:text-white dark:placeholder:text-gray-500 dark:hover:border-gray-500"
      />
    </div>
  );
}

export function ListView<T>({
  columns,
  data,
  rowKey,
  rowHref,
  onRowClick,
  loading,
  fetching,
  error,
  onRefresh,
  search,
  filters,
  onClearFilters,
  toolbar,
  page,
  onPageChange,
  empty,
}: ListViewProps<T>) {
  const router = useRouter();
  const rows = data?.data;
  const meta = data?.meta;
  const hasNext = !!meta && meta.current_page < meta.last_page;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <div className="flex flex-col gap-3 border-b border-gray-200 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between dark:border-gray-700">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {search && <DebouncedSearch {...search} />}
          {filters}
        </div>
        <div className="flex items-center gap-2">
          {toolbar}
          {onClearFilters && (
            <Button variant="outline" size="lg" onClick={onClearFilters} className="text-gray-500 dark:text-gray-400">
              <FilterX /> Сбросить
            </Button>
          )}
          <Button variant="outline" size="lg" onClick={onRefresh} disabled={fetching}>
            <RefreshCw className={cn(fetching && "animate-spin")} /> Обновить
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
          <thead className="bg-gray-50 text-[11px] font-semibold tracking-wider text-gray-500 uppercase dark:bg-gray-700/40 dark:text-gray-400">
            <tr>
              {columns.map((column) => (
                <th key={column.header} scope="col" className={cn("px-4 py-3 whitespace-nowrap sm:px-6", column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {loading &&
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {columns.map((column, j) => (
                    <td key={column.header} className="px-4 py-4 sm:px-6">
                      <div
                        className="h-4 animate-pulse rounded bg-gray-200 dark:bg-gray-700"
                        style={{ width: `${j === 0 ? 70 : 40 + ((i * 13 + j * 7) % 40)}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && error && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-14">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
                      <AlertTriangle className="size-5" />
                    </span>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Не удалось загрузить данные</p>
                    <p className="text-xs">{error.message}</p>
                    <Button variant="outline" onClick={onRefresh}>
                      Повторить
                    </Button>
                  </div>
                </td>
              </tr>
            )}

            {!loading && !error && rows?.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-14">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <span className="mb-1 flex size-10 items-center justify-center rounded-xl bg-gray-100 text-gray-400 dark:bg-gray-700/60 dark:text-gray-500">
                      <Inbox className="size-5" />
                    </span>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{empty.title}</p>
                    {empty.description && <p className="text-xs">{empty.description}</p>}
                  </div>
                </td>
              </tr>
            )}

            <AnimatePresence initial={false}>
              {!loading &&
                !error &&
                rows?.map((row, index) => {
                  const href = rowHref?.(row);
                  const activate = href ? () => router.push(href) : onRowClick ? () => onRowClick(row) : undefined;
                  return (
                    <motion.tr
                      key={rowKey(row)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(index * 0.02, 0.2) }}
                      onClick={activate}
                      onKeyDown={activate ? (e) => e.key === "Enter" && activate() : undefined}
                      tabIndex={activate ? 0 : undefined}
                      className={cn(
                        "transition-colors outline-none hover:bg-gray-50 focus-visible:bg-gray-50 dark:hover:bg-gray-700/40 dark:focus-visible:bg-gray-700/40",
                        activate && "cursor-pointer",
                      )}
                    >
                      {columns.map((column, j) => (
                        <td
                          key={column.header}
                          className={cn(
                            "px-4 py-3.5 whitespace-nowrap sm:px-6",
                            j === 0 && "font-semibold text-gray-900 dark:text-white",
                            column.className,
                          )}
                        >
                          {column.cell(row)}
                        </td>
                      ))}
                    </motion.tr>
                  );
                })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 sm:px-6 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {meta && meta.total > 0 ? (
            <>
              Показано{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {meta.from}–{meta.to}
              </span>{" "}
              из <span className="font-semibold text-gray-900 dark:text-white">{meta.total}</span>
            </>
          ) : (
            <>Нет записей</>
          )}
        </p>
        <div className="flex items-center gap-2">
          {meta && meta.last_page > 1 && (
            <span className="mr-1 text-xs text-gray-500 dark:text-gray-400">
              Страница {page} из {meta.last_page}
            </span>
          )}
          <Button variant="outline" size="icon-lg" aria-label="Предыдущая страница" disabled={page <= 1 || loading} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon-lg" aria-label="Следующая страница" disabled={!hasNext || loading} onClick={() => onPageChange(page + 1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
