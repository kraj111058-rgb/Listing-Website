"use client";

import { useMemo, useState } from "react";
import { useCurrentUser, useMyListings, useReceivedReviews } from "@/services";
import { CustomerReviewsList } from "./customer-reviews-list";
import { CustomerReviewsStatsCard } from "./customer-reviews-stats-card";

export function CustomerReviewsView() {
  const [page, setPage] = useState(1);
  const pageLimit = 10;
  const [selectedListingId, setSelectedListingId] = useState("all");

  const { data: currentUser } = useCurrentUser();
  const { data: myListingsRes } = useMyListings({
    page: 1,
    pageLimit: 100,
  });
  const { data: reviewsRes, isLoading } = useReceivedReviews(currentUser?.id, {
    page,
    pageLimit,
    listingId: selectedListingId,
  });

  const receivedReviews = reviewsRes?.data ?? [];
  const total = reviewsRes?.total ?? 0;
  const totalPages = reviewsRes?.totalPages ?? 0;

  const listingOptions = useMemo(() => {
    const listings = myListingsRes?.data ?? [];
    return [
      { value: "all", label: "All My Businesses" },
      ...listings.map((l) => ({
        value: l.id,
        label: l.name,
      })),
    ];
  }, [myListingsRes?.data]);

  const avgRating = useMemo(() => {
    if (receivedReviews.length === 0) return 0;
    const sum = receivedReviews.reduce((acc, r) => acc + Number(r.rating), 0);
    return Number((sum / receivedReviews.length).toFixed(1));
  }, [receivedReviews]);

  const fiveStarCount = useMemo(
    () => receivedReviews.filter((r) => Number(r.rating) === 5).length,
    [receivedReviews]
  );

  const handleListingFilterChange = (nextListingId: string) => {
    setSelectedListingId(nextListingId);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Customer Reviews
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Track verified customer reviews and ratings submitted on your registered businesses.
        </p>
      </div>

      {/* Stats Cards */}
      <CustomerReviewsStatsCard
        avgRating={avgRating}
        totalReviews={total}
        fiveStarCount={fiveStarCount}
      />

      {/* Received Reviews List */}
      <CustomerReviewsList
        reviews={receivedReviews}
        isLoading={isLoading}
        listingOptions={listingOptions}
        selectedListingId={selectedListingId}
        onListingFilterChange={handleListingFilterChange}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
