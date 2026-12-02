"use client";

import { AlertModal } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ListingApprovalStatus, ListingStatus } from "@/enums";
import { useDebounce } from "@/hooks";
import type { FaqFormValues } from "@/schemas";
import { useCurrentUser } from "@/services/auth";
import {
  useCreateFaq,
  useDeleteFaq,
  useMyFaqs,
  useToggleFaqStatus,
  useUpdateFaq,
  type ListingFaqWithListing,
} from "@/services/faq";
import { useMyListings } from "@/services/listing";
import { PlusCircle } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FaqsEmpty } from "./faqs-empty";
import { FaqsFilters, type FaqStatusTabItem } from "./faqs-filters";
import { FaqsTable } from "./faqs-table";
import { ManageFaqModal } from "./manage-faq-modal";

const STATUS_TABS: FaqStatusTabItem[] = [
  { id: "All", label: "All" },
  { id: ListingApprovalStatus.APPROVED, label: "Approved" },
  { id: ListingApprovalStatus.PENDING, label: "Pending" },
  { id: ListingApprovalStatus.REJECTED, label: "Rejected" },
];

interface FaqsManagerViewProps {
  initialListingId?: string;
}

export function FaqsManagerView({ initialListingId }: FaqsManagerViewProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedListingId =
    searchParams.get("listingId") || initialListingId || "All";

  // Current logged in user
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const userId = currentUser?.id;

  // Real Listings query (fetch ONLY approved listings of this user)
  const { data: listingsResponse } = useMyListings({
    page: 1,
    pageLimit: 100,
    approvalStatus: ListingApprovalStatus.APPROVED,
  });
  const approvedListings = listingsResponse?.data || [];

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 400);

  // Pagination
  const [page, setPage] = useState(1);
  const pageLimit = 10;

  // Modals state
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<ListingFaqWithListing | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [faqToDelete, setFaqToDelete] = useState<ListingFaqWithListing | null>(null);

  // Real FAQs Query
  const { data: faqsResponse, isLoading: isFaqsLoading } = useMyFaqs(userId, {
    page,
    pageLimit,
    search: debouncedSearch,
    approvalStatus:
      statusFilter !== "All"
        ? (statusFilter as ListingApprovalStatus)
        : undefined,
    listingId: selectedListingId !== "All" ? selectedListingId : undefined,
  });

  const isLoading = isUserLoading || isFaqsLoading;
  const faqs = faqsResponse?.data || [];
  const total = faqsResponse?.total || 0;

  // Mutations
  const { mutate: createFaq, isPending: isCreating } = useCreateFaq();
  const { mutate: updateFaq, isPending: isUpdating } = useUpdateFaq();
  const {
    mutate: toggleStatus,
    isPending: isTogglingStatus,
    variables: togglingVars,
  } = useToggleFaqStatus();
  const { mutate: deleteFaq, isPending: isDeleting } = useDeleteFaq();
  const togglingId = isTogglingStatus ? togglingVars?.id ?? null : null;

  // Handlers
  const handleOpenAdd = () => {
    setEditingFaq(null);
    setIsManageModalOpen(true);
  };

  const handleOpenEdit = (faq: ListingFaqWithListing) => {
    setEditingFaq(faq);
    setIsManageModalOpen(true);
  };

  const handleOpenDelete = (faq: ListingFaqWithListing) => {
    setFaqToDelete(faq);
    setIsDeleteModalOpen(true);
  };

  const handleToggleActive = (id: string, nextStatus: ListingStatus) => {
    toggleStatus({ id, status: nextStatus });
  };

  const handleSaveFaq = (data: FaqFormValues) => {
    if (editingFaq) {
      updateFaq(
        {
          id: editingFaq.id,
          question: data.question,
          answer: data.answer,
          status: data.isActive ? ListingStatus.ACTIVE : ListingStatus.INACTIVE,
        },
        {
          onSuccess: () => {
            setEditingFaq(null);
            setIsManageModalOpen(false);
          },
        }
      );
    } else {
      createFaq(
        {
          listing_id: data.listingId,
          question: data.question,
          answer: data.answer,
          status: data.isActive ? ListingStatus.ACTIVE : ListingStatus.INACTIVE,
        },
        {
          onSuccess: () => {
            setIsManageModalOpen(false);
          },
        }
      );
    }
  };

  const confirmDeleteFaq = () => {
    if (faqToDelete) {
      deleteFaq(faqToDelete.id, {
        onSuccess: () => {
          setFaqToDelete(null);
          setIsDeleteModalOpen(false);
        },
      });
    }
  };

  const handleListingChange = (val: string) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (val === "All") {
      nextParams.delete("listingId");
    } else {
      nextParams.set("listingId", val);
    }
    const qs = nextParams.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setPage(1);
  };

  const hasActiveFilter =
    Boolean(debouncedSearch) ||
    statusFilter !== "All" ||
    selectedListingId !== "All";

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-7 rounded-3xl bg-linear-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white shadow-xl shadow-indigo-950/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 relative z-10">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold mb-1">
            <span>Listing Add-ons</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Custom Business FAQs
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200/80 max-w-xl font-normal">
            Add detailed answers to common customer questions. FAQs become
            publicly visible on your business page once approved by admin.
          </p>
        </div>

        <div className="flex items-center gap-2.5 relative z-10">
          <Button
            onClick={handleOpenAdd}
            className="h-10 sm:h-11 px-4 sm:px-5 rounded-xl bg-white hover:bg-slate-100 text-indigo-950 text-xs sm:text-sm font-bold shadow-md cursor-pointer flex items-center gap-2 transition-all shrink-0"
          >
            <PlusCircle className="size-4 text-indigo-600" />
            <span>Add FAQ</span>
          </Button>
        </div>
      </div>

      {/* 2. Filters & Search */}
      <FaqsFilters
        tabs={STATUS_TABS}
        activeFilter={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setPage(1);
        }}
        listings={approvedListings}
        selectedListingId={selectedListingId}
        onListingChange={handleListingChange}
      />

      {/* 3. Main Data Content */}
      {faqs.length === 0 && !isLoading && !hasActiveFilter ? (
        <FaqsEmpty onAddNew={handleOpenAdd} />
      ) : (
        <FaqsTable
          faqs={faqs}
          isLoading={isLoading}
          total={total}
          currentPage={page}
          pageLimit={pageLimit}
          onPageChange={setPage}
          hasActiveFilter={hasActiveFilter}
          togglingId={togglingId}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onToggleActive={handleToggleActive}
        />
      )}

      {/* 4. Add / Edit FAQ Modal */}
      <ManageFaqModal
        open={isManageModalOpen}
        onOpenChange={(open) => {
          if (!isCreating && !isUpdating) {
            setIsManageModalOpen(open);
            if (!open) setEditingFaq(null);
          }
        }}
        editingFaq={editingFaq}
        listings={approvedListings}
        defaultListingId={selectedListingId}
        isSubmitting={isCreating || isUpdating}
        onSave={handleSaveFaq}
      />

      {/* 5. Delete FAQ AlertModal */}
      <AlertModal
        open={isDeleteModalOpen}
        onOpenChange={(open) => {
          if (!isDeleting) {
            setIsDeleteModalOpen(open);
            if (!open) setFaqToDelete(null);
          }
        }}
        title="Delete Custom FAQ"
        description={`Are you sure you want to permanently delete this FAQ ("${faqToDelete?.question}")? This action cannot be undone.`}
        confirmLabel={isDeleting ? "Deleting..." : "Delete FAQ"}
        confirmVariant="destructive"
        isLoading={isDeleting}
        onConfirm={confirmDeleteFaq}
      />
    </div>
  );
}
