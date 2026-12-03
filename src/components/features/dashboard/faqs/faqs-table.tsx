"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  MoreVertical,
  AlertCircle,
} from "lucide-react";
import { DataTable } from "@/components/common/data-table";
import { PopoverMenu } from "@/components/common/popover-menu";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ListingApprovalStatus, ListingStatus } from "@/enums";
import { formatDate } from "@/lib/utils";
import type { ListingFaqWithListing } from "@/services/faq";

interface FaqActionsCellProps {
  faq: ListingFaqWithListing;
  onEdit: (faq: ListingFaqWithListing) => void;
  onDelete: (faq: ListingFaqWithListing) => void;
}

function FaqActionsCell({ faq, onEdit, onDelete }: FaqActionsCellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex items-center justify-end">
      <PopoverMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        trigger={
          <Button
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
          {/* Edit FAQ */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMenuOpen(false);
              onEdit(faq);
            }}
            className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-primary/10 hover:text-primary transition-all text-xs cursor-pointer"
          >
            <Edit className="size-4 text-indigo-600" />
            <span>Edit FAQ</span>
          </Button>

          {/* Delete FAQ */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMenuOpen(false);
              onDelete(faq);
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

interface FaqsTableProps {
  faqs: ListingFaqWithListing[];
  isLoading?: boolean;
  total?: number;
  currentPage?: number;
  pageLimit?: number;
  onPageChange?: (page: number) => void;
  hasActiveFilter?: boolean;
  togglingId?: string | null;
  onEdit: (faq: ListingFaqWithListing) => void;
  onDelete: (faq: ListingFaqWithListing) => void;
  onToggleActive: (id: string, nextStatus: ListingStatus) => void;
}

export function FaqsTable({
  faqs,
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
}: FaqsTableProps) {
  const columns = useMemo<ColumnDef<ListingFaqWithListing>[]>(
    () => [
      // 1. Index Column matching My Business Listings
      {
        id: "index",
        header: "No.",
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-slate-500">
            {(currentPage - 1) * pageLimit + row.index + 1}
          </span>
        ),
      },

      // 2. Question & Answer Column
      {
        id: "questionAndAnswer",
        header: "Question & Answer",
        cell: ({ row }) => {
          const faq = row.original;
          return (
            <div className="min-w-[260px] max-w-md space-y-1 py-1">
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1">
                {faq.question}
              </h4>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          );
        },
      },

      // 3. Business Listing Column
      {
        id: "listing",
        header: "Business Listing",
        cell: ({ row }) => {
          const faq = row.original;
          const listingName = faq.listing?.name || "Business Listing";

          return (
            <div className="min-w-[160px] max-w-[220px]">
              <span
                className="font-semibold text-slate-900 text-sm truncate block"
                title={listingName}
              >
                {listingName}
              </span>
            </div>
          );
        },
      },

      // 4. Approval Status Column
      {
        id: "approval",
        header: "Approval Status",
        cell: ({ row }) => {
          const faq = row.original;
          const approvalStatus = faq.approval_status;

          return (
            <div className="flex items-center gap-1.5 min-w-[110px]">
              {approvalStatus === ListingApprovalStatus.APPROVED && (
                <Badge variant="emerald" className="gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Approved</span>
                </Badge>
              )}

              {approvalStatus === ListingApprovalStatus.PENDING && (
                <Badge variant="amber" className="gap-1 font-semibold">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span>Pending</span>
                </Badge>
              )}

              {approvalStatus === ListingApprovalStatus.REJECTED && (
                <div className="flex items-center gap-1">
                  <Badge variant="rose" className="gap-1 font-semibold">
                    <XCircle className="w-3 h-3 text-rose-600" />
                    <span>Rejected</span>
                  </Badge>

                  {faq.rejection_reason && (
                    <PopoverMenu
                      align="start"
                      contentClass="w-64 p-3 text-xs space-y-1 bg-white border border-rose-200 shadow-md"
                      trigger={
                        <button
                          type="button"
                          className="size-5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 flex items-center justify-center cursor-pointer transition-colors"
                          title="View Rejection Reason"
                        >
                          <AlertCircle className="size-3" />
                        </button>
                      }
                    >
                      <span className="font-bold text-rose-700 block">
                        Rejection Reason:
                      </span>
                      <p className="text-slate-600 leading-relaxed">
                        {faq.rejection_reason}
                      </p>
                    </PopoverMenu>
                  )}
                </div>
              )}
            </div>
          );
        },
      },

      // 5. Active/Inactive Toggle Switch matching My Listings Table
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const faq = row.original;
          const isApproved =
            faq.approval_status === ListingApprovalStatus.APPROVED;
          const isActive = isApproved && faq.status === ListingStatus.ACTIVE;
          const isRowToggling = togglingId === faq.id;

          return (
            <div className="flex items-center gap-2 min-w-[110px]">
              <Switch
                checked={isActive}
                disabled={!isApproved || isRowToggling}
                onCheckedChange={() =>
                  onToggleActive(
                    faq.id,
                    faq.status === ListingStatus.ACTIVE
                      ? ListingStatus.INACTIVE
                      : ListingStatus.ACTIVE
                  )
                }
                className="cursor-pointer data-[checked]:bg-emerald-600"
                title={
                  isApproved
                    ? isActive
                      ? "Active"
                      : "Inactive"
                    : "Only approved FAQs can be toggled"
                }
              />
              <span
                className={`text-xs font-semibold select-none ${
                  !isApproved
                    ? "text-slate-400"
                    : isActive
                    ? "text-emerald-700"
                    : "text-slate-500"
                }`}
              >
                {!isApproved ? "Disabled" : isActive ? "Active" : "Inactive"}
              </span>
            </div>
          );
        },
      },

      // 6. Created Date
      {
        id: "created_at",
        header: "Created Date",
        cell: ({ row }) => (
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },

      // 7. Actions Column with PopoverMenu
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <FaqActionsCell
            faq={row.original}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ),
      },
    ],
    [onEdit, onDelete, onToggleActive, currentPage, pageLimit, togglingId]
  );

  return (
    <DataTable
      columns={columns}
      data={faqs}
      total={total}
      currentPage={currentPage}
      pageLimit={pageLimit}
      onPageChange={onPageChange}
      isLoading={isLoading}
      emptyMessage={
        hasActiveFilter
          ? "No FAQs found matching your criteria."
          : "No FAQs found."
      }
    />
  );
}
