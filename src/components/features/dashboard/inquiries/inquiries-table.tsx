"use client";

import { DataTable } from "@/components/common/data-table";
import { PopoverMenu } from "@/components/common/popover-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceProductInquiryStatus } from "@/enums";
import { formatDate } from "@/lib/utils";
import type { ServiceProductInquiryWithRelations } from "@/services";
import { type ColumnDef } from "@tanstack/react-table";
import {
  CheckCircle2,
  Clock,
  Eye,
  MessageSquare,
  MoreVertical,
  Phone,
  Trash2,
  XCircle
} from "lucide-react";
import { useMemo, useState } from "react";

interface InquiriesTableProps {
  data: ServiceProductInquiryWithRelations[];
  isLoading?: boolean;
  total?: number;
  currentPage?: number;
  pageLimit?: number;
  hasActiveFilter?: boolean;
  onPageChange?: (page: number) => void;
  onViewDetails: (inquiry: ServiceProductInquiryWithRelations) => void;
  onStatusChange: (
    id: string,
    newStatus: ServiceProductInquiryStatus
  ) => void;
  onDelete: (inquiry: ServiceProductInquiryWithRelations) => void;
}

export function InquiriesTable({
  data,
  isLoading = false,
  total,
  currentPage = 1,
  pageLimit = 10,
  hasActiveFilter = false,
  onPageChange,
  onViewDetails,
  onStatusChange,
  onDelete,
}: InquiriesTableProps) {
  const columns = useMemo<ColumnDef<ServiceProductInquiryWithRelations>[]>(
    () => [
      // 1. Customer
      {
        accessorKey: "full_name",
        header: "Customer",
        cell: ({ row }) => {
          const item = row.original;

          return (
            <div className="min-w-[160px] space-y-0.5">
              <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {item.full_name}
              </p>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <a
                  href={`tel:${item.phone}`}
                  className="hover:text-indigo-600 transition-colors flex items-center gap-1"
                >
                  <Phone size={11} className="text-slate-400" />
                  <span>{item.phone}</span>
                </a>
              </div>
            </div>
          );
        },
      },

      // 2. Business Listing
      {
        id: "listingName",
        header: "Business Listing",
        cell: ({ row }) => {
          const item = row.original;
          const meta = [item.listing?.category?.name, item.listing?.city?.name]
            .filter(Boolean)
            .join(" • ");
          return (
            <div className="min-w-[170px] space-y-0.5">
              <p className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-[220px]">
                {item.listing?.name || "Business Listing"}
              </p>
              {meta && (
                <p className="text-xs text-slate-500 truncate">{meta}</p>
              )}
            </div>
          );
        },
      },

      // 3. Service Requested
      {
        accessorKey: "service",
        header: "Service Requested",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="min-w-[170px] space-y-0.5">
              <p className="text-xs font-bold text-indigo-700 truncate max-w-[200px]">
                {item.service_item?.name || item.service}
              </p>
            </div>
          );
        },
      },

      // 4. Contact Preference
      {
        accessorKey: "preferred_contact",
        header: "Contact Via",
        cell: ({ row }) => {
          const method = row.original.preferred_contact;

          if (method === "WhatsApp") {
            return (
              <Badge variant="teal" className="gap-1 font-semibold">
                <MessageSquare className="w-3 h-3 text-teal-600" />
                <span>WhatsApp</span>
              </Badge>
            );
          }

          return (
            <Badge variant="indigo" className="gap-1 font-semibold">
              <Phone className="w-3 h-3 text-indigo-600" />
              <span>Phone Call</span>
            </Badge>
          );
        },
      },

      // 5. Status
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <div className="flex items-center min-w-[110px]">
              {status === "Pending" && (
                <Badge variant="amber" className="gap-1 font-semibold">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span>Pending</span>
                </Badge>
              )}
              {status === "Resolved" && (
                <Badge variant="emerald" className="gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Resolved</span>
                </Badge>
              )}
              {status === "Rejected" && (
                <Badge variant="rose" className="gap-1 font-semibold">
                  <XCircle className="w-3 h-3 text-rose-600" />
                  <span>Rejected</span>
                </Badge>
              )}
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

      // 6. Actions
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const item = row.original;
          const [menuOpen, setMenuOpen] = useState(false);
          const cleanPhone = item.phone.replace(/[^0-9]/g, "");
          const waUrl = `https://wa.me/91${cleanPhone.slice(-10)}?text=${encodeURIComponent(
            `Hello ${item.full_name}, regarding your inquiry on OneListy for ${item.service_item?.name || item.service}: `
          )}`;

          return (
            <div className="flex items-center justify-end gap-1.5">
              {/* Direct Quick WhatsApp or Call CTA */}
              {item.preferred_contact === "WhatsApp" ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Chat on WhatsApp"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 rounded-lg border-teal-200 bg-teal-50/60 hover:bg-teal-100 text-teal-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <MessageSquare size={12} className="text-teal-600" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </Button>
                </a>
              ) : (
                <a href={`tel:${item.phone}`} title="Call Customer">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 rounded-lg border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100 text-indigo-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Phone size={12} className="text-indigo-600" />
                    <span className="hidden sm:inline">Call</span>
                  </Button>
                </a>
              )}

              {/* More Menu */}
              <PopoverMenu
                open={menuOpen}
                onOpenChange={setMenuOpen}
                trigger={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                  >
                    <MoreVertical size={15} />
                  </Button>
                }
                align="end"
                contentClass="w-48 p-1"
              >
                <div className="flex flex-col gap-0.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMenuOpen(false);
                      onViewDetails(item);
                    }}
                    className="w-full justify-start font-semibold gap-2 h-8.5 px-2 hover:bg-slate-100 text-xs cursor-pointer"
                  >
                    <Eye size={14} className="text-slate-500" />
                    <span>View Details</span>
                  </Button>

                  {item.status !== "Resolved" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setMenuOpen(false);
                        onStatusChange(item.id, "Resolved");
                      }}
                      className="w-full justify-start font-semibold gap-2 h-8.5 px-2 hover:bg-emerald-50 hover:text-emerald-700 text-xs cursor-pointer"
                    >
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      <span>Mark as Resolved</span>
                    </Button>
                  )}

                  {item.status !== "Pending" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setMenuOpen(false);
                        onStatusChange(item.id, "Pending");
                      }}
                      className="w-full justify-start font-semibold gap-2 h-8.5 px-2 hover:bg-amber-50 hover:text-amber-700 text-xs cursor-pointer"
                    >
                      <Clock size={14} className="text-amber-600" />
                      <span>Mark as Pending</span>
                    </Button>
                  )}

                  {item.status !== "Rejected" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setMenuOpen(false);
                        onStatusChange(item.id, "Rejected");
                      }}
                      className="w-full justify-start font-semibold gap-2 h-8.5 px-2 hover:bg-rose-50 hover:text-rose-700 text-xs cursor-pointer"
                    >
                      <XCircle size={14} className="text-rose-600" />
                      <span>Mark as Rejected</span>
                    </Button>
                  )}

                  <div className="my-1 border-t border-slate-100" />

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(item);
                    }}
                    className="w-full justify-start font-semibold gap-2 h-8.5 px-2 hover:bg-rose-50 text-rose-600 hover:text-rose-700 text-xs cursor-pointer"
                  >
                    <Trash2 size={14} />
                    <span>Delete Inquiry</span>
                  </Button>
                </div>
              </PopoverMenu>
            </div>
          );
        },
      },
    ],
    [onViewDetails, onStatusChange, onDelete]
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      total={total}
      currentPage={currentPage}
      pageLimit={pageLimit}
      onPageChange={onPageChange}
      emptyMessage={
        hasActiveFilter
          ? "No inquiries found matching your criteria."
          : "No inquiries found."
      }
    />
  );
}
