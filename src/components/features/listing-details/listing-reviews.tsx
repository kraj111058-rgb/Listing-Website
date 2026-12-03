import { Button } from "@/components/ui/button";
import type { ListingWithRelations } from "@/services/listing";
import { LogIn, MessageSquare, Star } from "lucide-react";
import Link from "next/link";

interface ListingReviewsProps {
  listing: ListingWithRelations;
}

export function ListingReviews({ listing }: ListingReviewsProps) {
  const ratingValue = Number(listing.rating ?? 0);
  const reviewsCount = Number(listing.reviews_count ?? 0);

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
        <div>
          <h2 className="font-bold text-xl sm:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
            <span>Customer Reviews</span>
            <span className="text-base text-slate-500 font-semibold">
              ({reviewsCount})
            </span>
          </h2>
        </div>

        {/* Rating summary */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={16}
                className={
                  star <= Math.floor(ratingValue)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-200"
                }
              />
            ))}
          </div>
          <span className="text-sm font-bold text-slate-900">
            {ratingValue.toFixed(1)} out of 5
          </span>
        </div>
      </div>

      {/* Login to Write Review Callout */}
      <div className="rounded-2xl p-4 sm:p-5 bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600 font-medium text-center sm:text-left">
          Have you used this business? Share your experience to help others.
        </p>
        <Link href="/login">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-[10px] text-xs font-bold text-indigo-600 border-indigo-200 hover:bg-indigo-50 shrink-0 cursor-pointer h-9 px-4"
          >
            <LogIn size={13} className="mr-1.5" />
            <span>Please login to write a review</span>
          </Button>
        </Link>
      </div>

      {/* Empty Reviews State */}
      <div className="py-8 px-4 text-center rounded-2xl bg-slate-50/60 border border-slate-200/70 space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
          <MessageSquare size={20} />
        </div>
        <p className="text-sm font-bold text-slate-900">
          No Reviews Yet
        </p>
        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          Be the first customer to review {listing.name} and help others discover their services.
        </p>
      </div>
    </div>
  );
}
