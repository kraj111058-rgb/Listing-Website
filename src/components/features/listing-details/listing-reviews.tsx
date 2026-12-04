"use client";

import { UserAvatar } from "@/components/common";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import {
  useCurrentUser,
  usePublicListingReviews,
  type ListingWithRelations,
} from "@/services";
import { LogIn, MessageSquare, Pencil, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ListingReviewModal } from "./listing-review-modal";

interface ListingReviewsProps {
  listing: ListingWithRelations;
}

export function ListingReviews({ listing }: ListingReviewsProps) {
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const { data: reviews = [], isLoading } = usePublicListingReviews(listing.id);

  const isOwner = Boolean(currentUser?.id && currentUser.id === listing.user_id);
  const hasAlreadyReviewed = Boolean(
    currentUser?.id && reviews.some((r) => r.user_id === currentUser.id)
  );

  const reviewsCount =
    reviews.length > 0 ? reviews.length : Number(listing.reviews_count ?? 0);
  const ratingValue =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
      : Number(listing.rating ?? 0);

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">
            Customer Reviews
          </h2>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/80 text-xs font-bold text-slate-900">
            <Star size={13} className="fill-amber-400 text-amber-400 shrink-0" />
            <span>{ratingValue.toFixed(1)}</span>
            <span className="text-slate-500 font-medium">({reviewsCount})</span>
          </div>
        </div>

        {/* Compact Action Button (Public Listing Details supports Add only; Edit is in Dashboard) */}
        {!currentUser ? (
          <Link href="/login">
            <Button
              type="button"
              size="sm"
              className="rounded-md text-xs font-semibold h-9 px-3.5 py-1.5 cursor-pointer gap-1.75"
            >
              <LogIn size={14} />
              <span>Log in to review</span>
            </Button>
          </Link>
        ) : !isOwner && !hasAlreadyReviewed ? (
          <Button
            type="button"
            size="sm"
            onClick={() => setIsReviewModalOpen(true)}
            className="rounded-md text-xs font-semibold h-9 px-3.5 py-1.5 cursor-pointer gap-1.75"
          >
            <Pencil size={14} />
            <span>Write a review</span>
          </Button>
        ) : null}
      </div>

      {/* Reviews List / Loading / Empty State */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((idx) => (
            <div key={idx} className="space-y-2.5 py-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-200/70 animate-pulse" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-28 bg-slate-200/70 animate-pulse rounded" />
                    <div className="h-3 w-20 bg-slate-200/60 animate-pulse rounded" />
                  </div>
                </div>
                <div className="h-3.5 w-20 bg-slate-200/60 animate-pulse rounded" />
              </div>
              <div className="h-4 w-full bg-slate-200/60 animate-pulse rounded" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-xl bg-slate-50/60 border border-slate-200/70 space-y-2.75">
          <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-500 border border-amber-400 flex items-center justify-center mx-auto">
            <MessageSquare size={20} />
          </div>
          <p className="text-base font-bold text-slate-900">No Reviews Yet</p>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed font-medium">
            Be the first customer to review {listing.name} and help others discover their services.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {reviews.map((review) => {
            const authorName = review.reviewer?.name || "Verified Customer";
            return (
              <div key={review.id} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={authorName}
                      src={review.reviewer?.avatar_url}
                      className="size-10"
                      fallbackClassName="bg-indigo-50 text-indigo-600 font-bold text-xs"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {authorName}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {formatDate(review.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={
                          star <= review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-200 text-slate-200"
                        }
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {review.comment}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Write Review Modal (Add Only on Public Listing Details) */}
      {currentUser && !isOwner && !hasAlreadyReviewed && (
        <ListingReviewModal
          listingId={listing.id}
          listingName={listing.name}
          open={isReviewModalOpen}
          onOpenChange={setIsReviewModalOpen}
        />
      )}
    </div>
  );
}
