"use client";

import { AlertModal } from "@/components/common";
import { ListingReviewModal } from "@/components/features/listing-details/listing-review-modal";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks";
import {
  useCurrentUser,
  useDeleteReview,
  useMyGivenReviews,
  type ListingReviewWithRelations,
} from "@/services";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MyReviewsList } from "./my-reviews-list";
import { MyReviewsStatsCard } from "./my-reviews-stats-card";

export function MyReviewsView() {
  const [page, setPage] = useState(1);
  const pageLimit = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 400);
  const [reviewToEdit, setReviewToEdit] =
    useState<ListingReviewWithRelations | null>(null);
  const [reviewToDelete, setReviewToDelete] =
    useState<ListingReviewWithRelations | null>(null);

  const { data: currentUser } = useCurrentUser();
  const { data: reviewsRes, isLoading } = useMyGivenReviews(currentUser?.id, {
    page,
    pageLimit,
    search: debouncedSearch || undefined,
  });
  const { mutate: deleteReview, isPending: isDeleting } = useDeleteReview();

  const reviews = reviewsRes?.data ?? [];
  const total = reviewsRes?.total ?? 0;
  const totalPages = reviewsRes?.totalPages ?? 0;

  const confirmDelete = () => {
    if (!reviewToDelete) return;
    deleteReview(reviewToDelete.id, {
      onSuccess: () => {
        setReviewToDelete(null);
      },
    });
  };

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return "0";
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const fiveStarCount = useMemo(
    () => reviews.filter((r) => Number(r.rating) === 5).length,
    [reviews]
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            My Reviews
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage and view all the reviews and ratings you have submitted for businesses.
          </p>
        </div>

        <Link href="/listings">
          <Button
            type="button"
            className="h-10 px-4 rounded-[10px] bg-[#5c67f2] hover:bg-[#4f59e0] text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Write New Review</span>
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <MyReviewsStatsCard
        totalReviews={total}
        avgRating={avgRating}
        fiveStarCount={fiveStarCount}
      />

      {/* Reviews List with Search & Pagination */}
      <MyReviewsList
        reviews={reviews}
        total={total}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onEdit={setReviewToEdit}
        onDelete={setReviewToDelete}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {/* Edit Review Modal */}
      {reviewToEdit && (
        <ListingReviewModal
          listingId={reviewToEdit.listing_id}
          listingName={reviewToEdit.listing?.name || "Business Listing"}
          existingReview={reviewToEdit}
          open={Boolean(reviewToEdit)}
          onOpenChange={(open) => {
            if (!open) setReviewToEdit(null);
          }}
        />
      )}

      {/* Delete Confirmation Alert Modal */}
      <AlertModal
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!isDeleting && !open) {
            setReviewToDelete(null);
          }
        }}
        isLoading={isDeleting}
        title="Delete Review"
        description={
          reviewToDelete
            ? `Are you sure you want to delete your review for "${
                reviewToDelete.listing?.name || "this business"
              }"? This action cannot be undone.`
            : "Are you sure you want to delete this review? This action cannot be undone."
        }
        confirmLabel={isDeleting ? "Deleting..." : "Delete Review"}
        cancelLabel="Cancel"
        confirmVariant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
