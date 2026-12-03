"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { type ColumnDef } from "@tanstack/react-table";
import { Briefcase, Edit, MoreVertical, Sparkles, Trash2 } from "lucide-react";
import { DataTable, PopoverMenu } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ListingStatus } from "@/enums";
import { formatDate } from "@/lib/utils";
import type { ListingServiceProductData } from "@/services/services-products";

interface ServiceActionsCellProps {
  item: ListingServiceProductData;
  onEdit: (item: ListingServiceProductData) => void;
  onDelete: (item: ListingServiceProductData) => void;
}

function ServiceActionsCell({
  item,
  onEdit,
  onDelete,
}: ServiceActionsCellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex items-center justify-end">
      <PopoverMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        trigger={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        }
        align="end"
        contentClass="w-36 p-1"
      >
        <div className="flex flex-col gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setMenuOpen(false);
              onEdit(item);
            }}
            className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-primary/10 hover:text-primary transition-all text-xs cursor-pointer"
          >
            <Edit className="size-4 text-indigo-600" />
            <span>Edit</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setMenuOpen(false);
              onDelete(item);
            }}
            className="w-full justify-start text-destructive gap-2 h-9 px-2 hover:text-destructive hover:bg-destructive/10 transition-all text-xs cursor-pointer"
          >
            <Trash2 className="size-4" />
            <span>Delete</span>
          </Button>
        </div>
      </PopoverMenu>
    </div>
  );
}

function formatPrice(price?: number | null): string {
  if (price === undefined || price === null) return "Quote on Request";
  if (Number(price) === 0) return "Free";
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

interface ListingServicesTableProps {
  items: ListingServiceProductData[];
  isLoading?: boolean;
  total?: number;
  currentPage?: number;
  pageLimit?: number;
  onPageChange?: (page: number) => void;
  hasActiveFilter?: boolean;
  togglingId?: string | null;
  onEdit: (item: ListingServiceProductData) => void;
  onDelete: (item: ListingServiceProductData) => void;
  onToggleActive: (id: string, nextStatus: ListingStatus) => void;
}

export function ListingServicesTable({
  items,
  isLoading = false,
  total,
  currentPage = 1,
  pageLimit = 10,
  onPageChange,
  hasActiveFilter = false,
  togglingId,
  onEdit,
  onDelete,
  onToggleActive,
}: ListingServicesTableProps) {
  const columns = useMemo<ColumnDef<ListingServiceProductData>[]>(
    () => [
      {
        id: "index",
        header: "No.",
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-slate-500">
            {(currentPage - 1) * pageLimit + row.index + 1}
          </span>
        ),
      },
      {
        id: "offering",
        header: "Service / Product",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-start gap-3 min-w-[240px] py-1">
              {item.image ? (
                <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200/70 shadow-2xs">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-indigo-500">
                  <Briefcase size={18} />
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate max-w-xs">
                    {item.name}
                  </h4>
                  {item.popular && (
                    <Badge
                      variant="amber"
                      className="text-[10px] font-bold px-1.5 py-0 gap-0.5 rounded-full"
                    >
                      <Sparkles className="size-2.5" />
                      <span>Popular</span>
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed max-w-md">
                  {item.description}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        id: "category",
        header: "Category",
        cell: ({ row }) => (
          <Badge
            variant="muted"
            className="font-semibold text-[11px] px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/60 whitespace-nowrap"
          >
            {row.original.category || "General"}
          </Badge>
        ),
      },
      {
        id: "price",
        header: "Price",
        cell: ({ row }) => {
          const price = row.original.price;
          const hasPrice = price !== undefined && price !== null;
          const isFree = hasPrice && Number(price) === 0;

          return (
            <div className="space-y-0.5 min-w-[115px]">
              <span
                className={`font-bold text-xs ${
                  isFree
                    ? "text-emerald-600"
                    : hasPrice
                    ? "text-slate-900"
                    : "text-slate-500 italic font-medium"
                }`}
              >
                {formatPrice(price)}
              </span>
              {hasPrice && !isFree && (
                <span className="block text-[10px] text-slate-400 font-medium">
                  Fixed / Starting
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original;
          const isActive = item.status === ListingStatus.ACTIVE;
          const isRowToggling = togglingId === item.id;

          return (
            <div className="flex items-center gap-2 min-w-[110px]">
              <Switch
                checked={isActive}
                disabled={isRowToggling}
                onCheckedChange={() =>
                  onToggleActive(
                    item.id,
                    isActive ? ListingStatus.INACTIVE : ListingStatus.ACTIVE
                  )
                }
                className="cursor-pointer data-[checked]:bg-emerald-600"
                title={
                  isActive
                    ? "Active (Visible on public listing)"
                    : "Inactive (Hidden from public listing)"
                }
              />
              <span
                className={`text-xs font-semibold select-none ${
                  isActive ? "text-emerald-700" : "text-slate-500"
                }`}
              >
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>
          );
        },
      },
      {
        id: "created_at",
        header: "Created Date",
        cell: ({ row }) => (
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <ServiceActionsCell
            item={row.original}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ),
      },
    ],
    [currentPage, pageLimit, onEdit, onDelete, onToggleActive, togglingId]
  );

  return (
    <DataTable
      columns={columns}
      data={items}
      total={total}
      currentPage={currentPage}
      pageLimit={pageLimit}
      onPageChange={onPageChange}
      isLoading={isLoading}
      emptyMessage={
        hasActiveFilter
          ? "No services or products found matching your criteria."
          : "No services or products found."
      }
    />
  );
}
