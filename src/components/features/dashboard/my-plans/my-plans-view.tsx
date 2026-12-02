"use client";

import { AdvertisePackages } from "@/components/features/advertise";
import { ListingPlanTier } from "@/enums";
import {
  useCurrentUser,
  useMyListingStats,
  useMyListings,
  type ListingWithRelations,
} from "@/services";
import { useState } from "react";
import { ListingPlansTable } from "./listing-plans-table";
import { MyPlansStats } from "./my-plans-stats";
import { UpgradePlanModal } from "./upgrade-plan-modal";

export function MyPlansView() {
  const [page, setPage] = useState(1);
  const pageLimit = 10;
  const [planFilter, setPlanFilter] = useState<string>("All");

  // Upgrade modal state
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(
    null
  );
  const [selectedPlanId, setSelectedPlanId] =
    useState<"featured" | "featured-pro">("featured");

  const { data: currentUser } = useCurrentUser();
  const { data: stats, isLoading: isStatsLoading } = useMyListingStats(currentUser?.id ?? "");
  const { data: listingsResponse, isLoading: isListingsLoading } =
    useMyListings({
      page,
      pageLimit,
      planTier: planFilter as ListingPlanTier | "All",
    });

  const listings = listingsResponse?.data ?? [];
  const total = listingsResponse?.total ?? 0;

  const handlePlanFilterChange = (nextPlan: string) => {
    setPlanFilter(nextPlan);
    setPage(1);
  };

  const handleUpgradeFromTable = (listing: ListingWithRelations) => {
    setSelectedListingId(listing.id);
    const targetPlan =
      listing.plan_tier === ListingPlanTier.FEATURED
        ? "featured-pro"
        : "featured";
    setSelectedPlanId(targetPlan);
    setIsUpgradeModalOpen(true);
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
          onUpgradeListing={handleUpgradeFromTable}
        />
      </div>

      <div className="pt-5 sm:pt-8 border-t border-t-slate-200/80">
        <AdvertisePackages isDashboard={true} />
      </div>

      {/* Upgrade Plan Modal */}
      <UpgradePlanModal
        open={isUpgradeModalOpen}
        onOpenChange={setIsUpgradeModalOpen}
        listings={listings}
        selectedListingId={selectedListingId}
        initialPlanId={selectedPlanId}
      />
    </div>
  );
}
