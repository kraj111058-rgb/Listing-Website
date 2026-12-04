"use client";

import Link from "next/link";
import {
  Building2,
  Edit,
  ExternalLink,
  MapPin,
  MessageSquare,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { AppPagination } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import type { ListingReviewWithRelations } from "@/services";

interface MyReviewsListProps {
  reviews: ListingReviewWithRelations[];
  total: number;
  isLoading?: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onEdit: (review: ListingReviewWithRelations) => void;
  onDelete: (review: ListingReviewWithRelations) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function MyReviewsList({
  reviews,
  total,
  isLoading = false,
  searchQuery,
  onSearchChange,
  onEdit,
  onDelete,
  currentPage,
  totalPages,
  onPageChange,
}: MyReviewsListProps) {
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search your review comments..."
            className="w-full h-9 pl-9 pr-4 rounded-xl border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400"
          />
        </div>
        <span className="text-xs sm:text-sm font-semibold text-slate-500">
          {total} {total === 1 ? "review" : "reviews"}
        </span>
      </div>

      {/* Review Cards / Loading / Empty State */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-48 bg-slate-200/70 animate-pulse rounded" />
                <div className="h-4 w-24 bg-slate-200/60 animate-pulse rounded" />
              </div>
              <div className="h-14 w-full bg-slate-200/60 animate-pulse rounded-xl" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {hasSearch ? "No matching reviews" : "No reviews posted yet"}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
            {hasSearch
              ? "Try adjusting your search query to find the review you're looking for."
              : "You haven't written any reviews for other listings yet. Share your experience to help others!"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const listingName = review.listing?.name || "Business Listing";
            const listingSlug = review.listing?.slug;
            const categoryName = review.listing?.category?.name;
            const cityName = review.listing?.city?.name;

            return (
              <div
                key={review.id}
                className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-3.5 hover:shadow-sm transition-shadow"
              >
                {/* Header: Business info, Rating, Date */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                        {listingName}
                      </h4>
                      {listingSlug && (
                        <Link
                          href={`/listings/${listingSlug}`}
                          target="_blank"
                          className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0"
                          title="Open Public Listing"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>

                    {(categoryName || cityName) && (
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs sm:text-sm text-slate-500">
                        {categoryName && (
                          <span className="font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md text-xs">
                            {categoryName}
                          </span>
                        )}
                        {categoryName && cityName && (
                          <span className="text-slate-300">•</span>
                        )}
                        {cityName && (
                          <span className="flex items-center gap-1 text-slate-500 text-xs sm:text-sm">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {cityName}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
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

                {/* Review Comment */}
                <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed bg-slate-50/70 p-3.5 sm:p-4 rounded-xl border border-slate-100">
                  &ldquo;{review.comment}&rdquo;
                </p>

                {/* Actions Footer */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">
                    Public Verified Review
                  </span>
                  <div className="flex items-center gap-2">
                    {listingSlug && (
                      <Link href={`/listings/${listingSlug}`} target="_blank">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 rounded-[8px] text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          View Listing
                        </Button>
                      </Link>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(review)}
                      className="h-8 px-2.5 rounded-[8px] text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 text-xs sm:text-sm font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(review)}
                      className="h-8 px-2.5 rounded-[8px] text-rose-500 hover:text-rose-700 hover:bg-rose-50 text-xs sm:text-sm font-semibold cursor-pointer flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </div>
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
