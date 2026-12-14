"use client";

import { AlertModal } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ListingApprovalStatus, ListingPlanTier, ListingStatus, PaymentType } from "@/enums";
import { useDebounce } from "@/hooks";
import { SUPABASE_CONSTANTS } from "@/lib/supabase";
import type { CustomPaymentFormValues } from "@/schemas";
import {
  useCurrentUser,
  useDeleteListing,
  useMyListings,
  useRemoveFiles,
  useSubmitPayment,
  useToggleListingStatus,
  useUploadFile,
  type ListingWithRelations,
} from "@/services";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { CustomUpiPaymentModal } from "../payments";
import { MyListingsEmpty } from "./my-listings-empty";
import { MyListingsFilters, type StatusTabItem } from "./my-listings-filters";
import { MyListingsTable } from "./my-listings-table";

const STATUS_TABS: StatusTabItem[] = [
  { id: "All", label: "All" },
  { id: ListingApprovalStatus.APPROVED, label: "Approved" },
  { id: ListingApprovalStatus.PENDING, label: "Pending" },
  { id: ListingApprovalStatus.REJECTED, label: "Rejected" },
];

export function MyListingsView() {
  const [page, setPage] = useState(1);
  const pageLimit = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 400);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [listingToDelete, setListingToDelete] = useState<ListingWithRelations | null>(null);
  const [paymentListing, setPaymentListing] = useState<ListingWithRelations | null>(null);

  const { data: currentUser } = useCurrentUser();

  const { data: listingsResponse, isLoading } = useMyListings({
    page,
    pageLimit,
    search: debouncedSearch,
    approvalStatus: statusFilter as ListingApprovalStatus | "All",
  });

  const listings = listingsResponse?.data ?? [];
  const total = listingsResponse?.total ?? 0;
  const hasActiveFilter = Boolean(debouncedSearch) || statusFilter !== "All";

  const handleFilterChange = (nextStatus: string) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleSearchChange = (nextSearch: string) => {
    setSearchQuery(nextSearch);
    setPage(1);
  };
  const {
    mutate: toggleListingStatus,
    isPending: isToggling,
    variables: togglingVariables,
  } = useToggleListingStatus();
  const { mutate: deleteListing, isPending: isDeleting } = useDeleteListing();
  const { mutate: removeFiles } = useRemoveFiles();
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();
  const { mutate: submitPayment, isPending: isSubmittingPayment } = useSubmitPayment();
  const isPaymentSubmitting = isUploading || isSubmittingPayment;

  const togglingId = isToggling ? togglingVariables?.id ?? null : null;

  const handleToggleActive = useCallback(
    (listing: ListingWithRelations) => {
      if (listing.approval_status !== ListingApprovalStatus.APPROVED) return;

      const nextStatus =
        listing.status === ListingStatus.ACTIVE
          ? ListingStatus.INACTIVE
          : ListingStatus.ACTIVE;

      toggleListingStatus({ id: listing.id, status: nextStatus });
    },
    [toggleListingStatus]
  );

  // Aligned with Admin BlogTable: delete record, then batch remove storage images
  const confirmDeleteListing = () => {
    if (!listingToDelete) return;

    const filesToRemove = [
      listingToDelete.logo,
      ...(listingToDelete.gallery || []),
    ].filter(Boolean) as string[];

    deleteListing(listingToDelete.id, {
      onSuccess: () => {
        if (filesToRemove.length > 0) {
          removeFiles({ fileUrls: filesToRemove });
        }
        setListingToDelete(null);
      },
    });
  };

  const handlePaymentModalSubmit = async (
    values: CustomPaymentFormValues,
    screenshotFile: File | null
  ) => {
    if (!paymentListing || !currentUser?.id || !paymentListing.plan_id) return;

    let uploadedUrl: string | null = null;

    if (screenshotFile) {
      const uploaded = await uploadFile({
        file: screenshotFile,
        folder: SUPABASE_CONSTANTS.STORAGE.FOLDERS.PAYMENTS,
      });
      uploadedUrl = uploaded.publicUrl;
    }

    const retryPaymentType =
      paymentListing.approval_status === ListingApprovalStatus.APPROVED
        ? PaymentType.RENEWAL
        : PaymentType.NEW_LISTING;

    submitPayment(
      {
        user_id: currentUser.id,
        listing_id: paymentListing.id,
        plan_id: paymentListing.plan_id,
        plan_tier: paymentListing.plan_tier as typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO,
        payment_type: retryPaymentType,
        transaction_id: values.transaction_id,
        payment_screenshot: uploadedUrl,
      },
      {
        onSuccess: () => {
          setPaymentListing(null);
        },
        onError: () => {
          if (uploadedUrl) {
            removeFiles({ fileUrls: [uploadedUrl] });
          }
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            My Business Listings
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your verified businesses, view verification status, and toggle visibility.
          </p>
        </div>

        <Link href="/dashboard/create-listing">
          <Button
            type="button"
            className="h-11 px-5 rounded-[10px] bg-[#5c67f2] hover:bg-[#4f59e0] text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-500/20 transition-all cursor-pointer flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New</span>
          </Button>
        </Link>
      </div>

      {/* Tabs Filter Bar with Base UI Tabs and Search */}
      <MyListingsFilters
        tabs={STATUS_TABS}
        activeFilter={statusFilter}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {/* Listings Table / Initial Empty State */}
      {!isLoading && listings.length === 0 && !hasActiveFilter ? (
        <MyListingsEmpty />
      ) : (
        <MyListingsTable
          data={listings}
          isLoading={isLoading}
          total={total}
          currentPage={page}
          pageLimit={pageLimit}
          hasActiveFilter={hasActiveFilter}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          togglingId={togglingId}
          onToggleActive={handleToggleActive}
          onDelete={setListingToDelete}
          onCompletePayment={setPaymentListing}
        />
      )}

      {/* Delete Confirmation Alert Modal */}
      <AlertModal
        open={Boolean(listingToDelete)}
        onOpenChange={(open) => {
          if (!isDeleting && !open) {
            setListingToDelete(null);
          }
        }}
        isLoading={isDeleting}
        title="Delete Business Listing"
        description={
          listingToDelete
            ? `Are you sure you want to delete "${listingToDelete.name}"? All associated inquiries, reviews, and catalog data will be permanently removed.`
            : "Are you sure you want to delete this listing? This action cannot be undone."
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete Listing"}
        cancelLabel="Cancel"
        confirmVariant="destructive"
        onConfirm={confirmDeleteListing}
      />

      {/* Complete / Retry UPI Payment Modal */}
      {paymentListing && (
        <CustomUpiPaymentModal
          open={Boolean(paymentListing)}
          onOpenChange={(isOpen) => {
            if (!isOpen && !isPaymentSubmitting) {
              setPaymentListing(null);
            }
          }}
          listingName={paymentListing.name}
          planName={paymentListing.plan?.name || paymentListing.plan_tier}
          planTier={paymentListing.plan_tier as typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO}
          amount={Number(paymentListing.plan?.price ?? (paymentListing.plan_tier === ListingPlanTier.FEATURED_PRO ? 499 : 199))}
          durationLabel={`${paymentListing.plan?.duration_months || 3} Months`}
          paymentType={
            paymentListing.approval_status === ListingApprovalStatus.APPROVED
              ? PaymentType.RENEWAL
              : PaymentType.NEW_LISTING
          }
          isSubmitting={isPaymentSubmitting}
          onSubmitPayment={handlePaymentModalSubmit}
        />
      )}
    </div>
  );
}
