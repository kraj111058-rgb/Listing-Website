"use client";

import { AdvertisePackages } from "@/components/features/advertise";
import { ListingPlanTier, PaymentType } from "@/enums";
import { SUPABASE_CONSTANTS } from "@/lib/supabase";
import { isPlanExpired } from "@/lib/utils";
import type { CustomPaymentFormValues } from "@/schemas";
import {
  useCurrentUser,
  useMyListingStats,
  useMyListings,
  useRemoveFiles,
  useSubmitPayment,
  useUploadFile,
  type ListingWithRelations,
} from "@/services";
import { useState } from "react";
import { CustomUpiPaymentModal } from "../payments";
import { ListingPlansTable } from "./listing-plans-table";
import { MyPlansStats } from "./my-plans-stats";
import {
  UpgradePlanModal,
  type UpgradePaymentSelection,
} from "./upgrade-plan-modal";

interface PlanPaymentTarget {
  listingId: string;
  listingName: string;
  planId: string;
  planName: string;
  planTier: typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO;
  amount: number;
  durationLabel: string;
  paymentType: typeof PaymentType.UPGRADE | typeof PaymentType.RENEWAL;
}

export function MyPlansView() {
  const [page, setPage] = useState(1);
  const pageLimit = 10;
  const [planFilter, setPlanFilter] = useState<string>("All");

  // Upgrade / Renewal modal states
  const [upgradeListing, setUpgradeListing] =  useState<ListingWithRelations | null>(null);
  const [paymentTarget, setPaymentTarget] = useState<PlanPaymentTarget | null>(null);

  const { data: currentUser } = useCurrentUser();
  const { data: stats, isLoading: isStatsLoading } = useMyListingStats(currentUser?.id ?? "");
  const { data: listingsResponse, isLoading: isListingsLoading } =
    useMyListings({
      page,
      pageLimit,
      planTier: planFilter as ListingPlanTier | "All",
    });

  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();
  const { mutate: removeFiles } = useRemoveFiles();
  const { mutate: submitPayment, isPending: isSubmittingPayment } = useSubmitPayment();
  const isPaymentSubmitting = isUploading || isSubmittingPayment;

  const listings = listingsResponse?.data ?? [];
  const total = listingsResponse?.total ?? 0;

  const handlePlanFilterChange = (nextPlan: string) => {
    setPlanFilter(nextPlan);
    setPage(1);
  };

  const handleActionFromTable = (listing: ListingWithRelations) => {
    const isExpiredPaid =
      listing.plan_tier !== ListingPlanTier.FREE &&
      isPlanExpired(listing.plan_expires_at);

    // Expired Paid Listing -> Direct Renew (same plan, no plan selection modal)
    if (isExpiredPaid && listing.plan_id) {
      setPaymentTarget({
        listingId: listing.id,
        listingName: listing.name,
        planId: listing.plan_id,
        planName: listing.plan?.name || listing.plan_tier,
        planTier: listing.plan_tier as typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO,
        amount: Number(
          listing.plan?.price ?? (listing.plan_tier === ListingPlanTier.FEATURED_PRO ? 499 : 199)
        ),
        durationLabel: `${listing.plan?.duration_months || 3} Months`,
        paymentType: PaymentType.RENEWAL,
      });
      return;
    }

    // Free Listing -> Open UpgradePlanModal to choose Featured / Featured Pro
    setUpgradeListing(listing);
  };

  const handleProceedToPayment = (selection: UpgradePaymentSelection) => {
    setPaymentTarget({
      listingId: selection.listing.id,
      listingName: selection.listing.name,
      planId: selection.planId,
      planName: selection.planName,
      planTier: selection.planTier,
      amount: selection.amount,
      durationLabel: selection.durationLabel,
      paymentType: selection.paymentType,
    });
  };

  const handlePaymentModalSubmit = async (
    values: CustomPaymentFormValues,
    screenshotFile: File | null
  ) => {
    if (!paymentTarget || !currentUser?.id) return;

    let uploadedUrl: string | null = null;

    if (screenshotFile) {
      const uploaded = await uploadFile({
        file: screenshotFile,
        folder: SUPABASE_CONSTANTS.STORAGE.FOLDERS.PAYMENTS,
      });
      uploadedUrl = uploaded.publicUrl;
    }

    submitPayment(
      {
        user_id: currentUser.id,
        listing_id: paymentTarget.listingId,
        plan_id: paymentTarget.planId,
        plan_tier: paymentTarget.planTier,
        payment_type: paymentTarget.paymentType,
        transaction_id: values.transaction_id,
        payment_screenshot: uploadedUrl,
      },
      {
        onSuccess: () => {
          setPaymentTarget(null);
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
    <div className="space-y-8">
      {/* Top Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          My Plans & Subscriptions
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Manage advertising plans individually per business listing, track validity, and boost your local reach.
        </p>
      </div>

      {/* Top Summary Stat Cards (4 Columns) */}
      <MyPlansStats stats={stats} isLoading={isStatsLoading} />

      {/* 1. Per-Listing Table */}
      <div className="bg-white rounded-2xl px-5 py-6 border border-slate-200/90 shadow-2xs">
        <ListingPlansTable
          listings={listings}
          isLoading={isListingsLoading}
          total={total}
          currentPage={page}
          pageLimit={pageLimit}
          planFilter={planFilter}
          onPlanFilterChange={handlePlanFilterChange}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onUpgradeListing={handleActionFromTable}
        />
      </div>

      <div className="pt-5 sm:pt-8 border-t border-t-slate-200/80">
        <AdvertisePackages isDashboard={true} />
      </div>

      {/* Upgrade Plan Modal (Free -> Choose Featured / Featured Pro) */}
      <UpgradePlanModal
        open={Boolean(upgradeListing)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setUpgradeListing(null);
        }}
        selectedListing={upgradeListing}
        initialPlanId={ListingPlanTier.FEATURED}
        onProceedToPayment={handleProceedToPayment}
      />

      {/* Custom UPI Payment Modal (Upgrade / Renewal) */}
      {paymentTarget && (
        <CustomUpiPaymentModal
          open={Boolean(paymentTarget)}
          onOpenChange={(isOpen) => {
            if (!isOpen && !isPaymentSubmitting) {
              setPaymentTarget(null);
            }
          }}
          listingName={paymentTarget.listingName}
          planName={paymentTarget.planName}
          planTier={paymentTarget.planTier}
          amount={paymentTarget.amount}
          durationLabel={paymentTarget.durationLabel}
          paymentType={paymentTarget.paymentType}
          isSubmitting={isPaymentSubmitting}
          onSubmitPayment={handlePaymentModalSubmit}
        />
      )}
    </div>
  );
}
