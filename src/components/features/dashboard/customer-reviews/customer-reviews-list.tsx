"use client";

import {
  AppPagination,
  SelectWithLabel,
  UserAvatar,
  type SelectOption,
} from "@/components/common";
import { formatDate } from "@/lib/utils";
import type { ListingReviewWithRelations } from "@/services";
import { Filter, MessageSquare, Star } from "lucide-react";

interface CustomerReviewsListProps {
  reviews: ListingReviewWithRelations[];
  isLoading?: boolean;
  listingOptions: SelectOption[];
  selectedListingId: string;
  onListingFilterChange: (value: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function CustomerReviewsList({
  reviews,
  isLoading = false,
  listingOptions,
  selectedListingId,
  onListingFilterChange,
  currentPage,
  totalPages,
  onPageChange,
}: CustomerReviewsListProps) {
  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>Filter by Business:</span>
        </div>
        <div className="w-full sm:w-72">
          <SelectWithLabel
            value={selectedListingId}
            onValueChange={onListingFilterChange}
            options={listingOptions}
            placeholder="All My Businesses"
            triggerClassName="h-9! bg-slate-50 border-slate-200 rounded-xl text-xs sm:text-sm font-medium"
          />
        </div>
      </div>

      {/* Reviews List / Loading / Empty State */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200/70 animate-pulse" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 bg-slate-200/70 animate-pulse rounded" />
                    <div className="h-3.5 w-44 bg-slate-200/60 animate-pulse rounded" />
                  </div>
                </div>
                <div className="h-4 w-24 bg-slate-200/60 animate-pulse rounded" />
              </div>
              <div className="h-4 w-full bg-slate-200/60 animate-pulse rounded" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No reviews found
          </h3>
          <p className="text-xs sm:text-sm text-slate-500">
            {selectedListingId !== "all"
              ? "No customer reviews match the selected business."
              : "You haven't received any customer reviews yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const authorName = review.reviewer?.name || "Verified Customer";
            return (
              <div
                key={review.id}
                className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-3.5 hover:shadow-sm transition-shadow"
              >
                {/* Header: User, Business Badge, Rating, Date */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={authorName}
                      src={review.reviewer?.avatar_url}
                      className="size-10"
                      fallbackClassName="bg-indigo-50 text-indigo-600 font-bold text-xs"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                        {authorName}
                      </h4>
                      {review.listing?.name && (
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md truncate">
                            {review.listing.name}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "fill-slate-200 text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs sm:text-sm text-slate-400 whitespace-nowrap">
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                </div>

                {/* Comment */}
                <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>
            );
          })}

          {totalPages > 1 && (
            <div className="pt-2">
              <AppPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={onPageChange}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
