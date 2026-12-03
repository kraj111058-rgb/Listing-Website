"use client";

import { AlertModal } from "@/components/common";
import { ServiceProductInquiryStatus } from "@/enums";
import { useDebounce } from "@/hooks";
import {
  useCurrentUser,
  useDeleteServiceProductInquiry,
  useMyServiceProductInquiries,
  useUpdateServiceProductInquiryStatus,
  type ServiceProductInquiryWithRelations,
} from "@/services";
import { useState } from "react";
import { InquiriesEmpty } from "./inquiries-empty";
import { InquiriesFilters, type InquiryStatusTabItem } from "./inquiries-filters";
import { InquiriesTable } from "./inquiries-table";
import { InquiryDetailsModal } from "./inquiry-details-modal";

const STATUS_TABS: InquiryStatusTabItem[] = [
  { id: "All", label: "All" },
  { id: ServiceProductInquiryStatus.PENDING, label: "Pending" },
  { id: ServiceProductInquiryStatus.RESOLVED, label: "Resolved" },
  { id: ServiceProductInquiryStatus.REJECTED, label: "Rejected" },
];

export function InquiriesView() {
  const [page, setPage] = useState(1);
  const pageLimit = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 400);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [activeInquiry, setActiveInquiry] =
    useState<ServiceProductInquiryWithRelations | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inquiryToDelete, setInquiryToDelete] =
    useState<ServiceProductInquiryWithRelations | null>(null);

  const { data: currentUser } = useCurrentUser();
  const { data: inquiriesRes, isLoading } = useMyServiceProductInquiries(
    currentUser?.id,
    {
      page,
      pageLimit,
      search: debouncedSearch || undefined,
      status: statusFilter as ServiceProductInquiryStatus | "All",
    }
  );

  const { mutate: updateStatus } = useUpdateServiceProductInquiryStatus();
  const { mutate: deleteInquiry, isPending: isDeleting } =
    useDeleteServiceProductInquiry();

  const inquiries = inquiriesRes?.data ?? [];
  const total = inquiriesRes?.total ?? 0;
  const hasActiveFilter = Boolean(debouncedSearch) || statusFilter !== "All";

  const handleStatusChange = (
    id: string,
    newStatus: ServiceProductInquiryStatus 
  ) => {
    updateStatus(
      { id, status: newStatus },
      {
        onSuccess: () => {
          if (activeInquiry && activeInquiry.id === id) {
            setActiveInquiry((prev) =>
              prev ? { ...prev, status: newStatus } : null
            );
          }
        },
      }
    );
  };

  const confirmDeleteInquiry = () => {
    if (!inquiryToDelete) return;

    deleteInquiry(inquiryToDelete.id, {
      onSuccess: () => {
        if (activeInquiry && activeInquiry.id === inquiryToDelete.id) {
          setIsModalOpen(false);
          setActiveInquiry(null);
        }
        setInquiryToDelete(null);
      },
    });
  };

  const handleOpenDetails = (inquiry: ServiceProductInquiryWithRelations) => {
    setActiveInquiry(inquiry);
    setIsModalOpen(true);
  };

  const handleFilterChange = (nextStatus: string) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearchQuery(nextSearch);
    setPage(1);
  };

  const handleResetFilters = () => {
    setStatusFilter("All");
    setSearchQuery("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Intro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Customer Inquiries
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your customer service inquiries, view request details, and
            update status.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <InquiriesFilters
        tabs={STATUS_TABS}
        activeFilter={statusFilter}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {/* Inquiries Table or Initial Empty State */}
      {!isLoading && inquiries.length === 0 && !hasActiveFilter ? (
        <InquiriesEmpty
          hasFilters={false}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <InquiriesTable
          data={inquiries}
          isLoading={isLoading}
          total={total}
          currentPage={page}
          pageLimit={pageLimit}
          hasActiveFilter={hasActiveFilter}
          onPageChange={setPage}
          onViewDetails={handleOpenDetails}
          onStatusChange={handleStatusChange}
          onDelete={setInquiryToDelete}
        />
      )}

      {/* Inquiry Full Details Inspection Modal */}
      <InquiryDetailsModal
        inquiry={activeInquiry}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />

      {/* Delete Confirmation Alert Modal */}
      <AlertModal
        open={Boolean(inquiryToDelete)}
        onOpenChange={(open) => {
          if (!isDeleting && !open) {
            setInquiryToDelete(null);
          }
        }}
        isLoading={isDeleting}
        title="Delete Customer Inquiry"
        description={
          inquiryToDelete
            ? `Are you sure you want to delete the inquiry from "${inquiryToDelete.full_name}"? This action cannot be undone.`
            : "Are you sure you want to delete this customer inquiry? This action cannot be undone."
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete Inquiry"}
        cancelLabel="Cancel"
        confirmVariant="destructive"
        onConfirm={confirmDeleteInquiry}
      />
    </div>
  );
}
