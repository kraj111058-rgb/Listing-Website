"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Loader } from "./app-loader";
import { AppPagination } from "./app-pagination";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  emptyMessage?: string;
  className?: string;
  tableClassName?: string;
  pageLimit?: number;
  showPagination?: boolean;
  total?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  isLoading?: boolean;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  emptyMessage = "No results found.",
  className,
  tableClassName,
  pageLimit = 10,
  showPagination,
  total,
  currentPage,
  onPageChange,
  isLoading = false,
}: DataTableProps<TData, TValue>) {
  const isServer = total !== undefined;
  const shouldShowPagination = showPagination ?? isServer;
  const activePage = currentPage ?? 1;
  const currentTotal = isServer ? (total ?? 0) : data.length;
  const totalPages = Math.max(1, Math.ceil(currentTotal / pageLimit));
  const startEntry =
    currentTotal > 0 ? (activePage - 1) * pageLimit + (data.length > 0 ? 1 : 0) : 0;
  const endEntry = Math.min(activePage * pageLimit, currentTotal);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden",
        className
      )}
    >
      <Table className={tableClassName}>
        <TableHeader className="bg-slate-50/80 border-b border-slate-200/80">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={cn(
                    "text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider py-3.5 px-4",
                    header.id === "actions" && "text-right"
                  )}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody className="divide-y divide-slate-100">
          {isLoading ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-48 text-center"
              >
                <Loader text="Loading data..." className="py-8" />
              </TableCell>
            </TableRow>
          ) : table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className="hover:bg-slate-50/60 transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="py-4 px-4 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-48 text-center text-muted-foreground font-medium text-base"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Pagination Footer (Server-side, aligned with Admin DataTable) */}
      {shouldShowPagination && currentTotal > 0 && (
        <div className="p-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
          <div className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-900">{startEntry}</span>{" "}
            to <span className="font-semibold text-slate-900">{endEntry}</span>{" "}
            of{" "}
            <span className="font-semibold text-slate-900">{currentTotal}</span>{" "}
            entries
          </div>

          {totalPages > 1 && (
            <AppPagination
              currentPage={activePage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              className="pt-0 w-auto mx-0"
            />
          )}
        </div>
      )}
    </div>
  );
}
