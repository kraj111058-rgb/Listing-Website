"use client";

import { useCurrentUser } from "@/services/auth";
import { useMyListingStats, useMyListings } from "@/services/listing";
import { useReceivedReviews } from "@/services/reviews";
import { useEffect } from "react";
import { DashboardListingsPreview } from "./dashboard-listings-preview";
import { DashboardReviewsPreview } from "./dashboard-reviews-preview";
import { DashboardStatsGrid } from "./dashboard-stats-grid";
import { DashboardWelcomeBanner } from "./dashboard-welcome-banner";

export function DashboardOverview() {
  const { data: currentUser } = useCurrentUser();
  const userProfile = currentUser?.profile;
  const displayName = userProfile?.name || currentUser?.email?.split("@")[0] || "User";

  const { data: stats, isLoading: isStatsLoading } = useMyListingStats(currentUser?.id ?? "");
  const { data: recentListingsResponse, isLoading: isListingsLoading } = useMyListings({
    page: 1,
    pageLimit: 5,
  });
  const { data: receivedReviewsRes, isLoading: isReviewsLoading } =
    useReceivedReviews(currentUser?.id, { page: 1, pageLimit: 8 });

  // Clean up any stale auth error hash from expired/reused verification links
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.includes("error")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  return (
    <div className="space-y-7">
      {/* 1. Welcome Banner */}
      <DashboardWelcomeBanner
        userName={displayName}
        totalListings={stats?.totalListings ?? 0}
        approvedListings={stats?.approvedListings ?? 0}
        pendingListings={stats?.pendingListings ?? 0}
        isLoading={isStatsLoading}
      />

      {/* 2. KPI Stats Cards */}
      <DashboardStatsGrid
        totalListings={stats?.totalListings ?? 0}
        approvedListings={stats?.approvedListings ?? 0}
        pendingListings={stats?.pendingListings ?? 0}
        activeListings={stats?.activeListings ?? 0}
        totalViews={stats?.totalViews ?? 0}
        reviewsCount={stats?.totalReviews ?? 0}
        avgRating={stats?.avgRating ?? 0}
        isLoading={isStatsLoading}
      />

      {/* 3. Main Split View: Listings Preview & Recent Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-7">
        <div className="lg:col-span-2">
          <DashboardListingsPreview
            listings={recentListingsResponse?.data ?? []}
            totalCount={recentListingsResponse?.total ?? 0}
            isLoading={isListingsLoading}
          />
        </div>
        <div>
          <DashboardReviewsPreview
            reviews={receivedReviewsRes?.data ?? []}
            isLoading={isReviewsLoading}
          />
        </div>
      </div>
    </div>
  );
}
