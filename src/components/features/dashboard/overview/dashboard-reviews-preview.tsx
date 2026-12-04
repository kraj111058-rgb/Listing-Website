"use client";

import { UserAvatar } from "@/components/common";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn, formatDate } from "@/lib/utils";
import type { ListingReviewWithRelations } from "@/services";
import { ArrowRight, Building2, MessageSquare, Star } from "lucide-react";
import Link from "next/link";
import * as React from "react";

interface DashboardReviewsPreviewProps {
  reviews?: ListingReviewWithRelations[];
  isLoading?: boolean;
}

export function DashboardReviewsPreview({
  reviews = [],
  isLoading = false,
}: DashboardReviewsPreviewProps) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap() + 1);
    };

    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api, reviews.length]);

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Recent Reviews Received
          </h3>
          <p className="text-xs text-slate-400">
            Customer feedback on your listings
          </p>
        </div>
        <Link
          href="/dashboard/customer-reviews"
          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Reviews Carousel Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
        {isLoading ? (
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-9.75 rounded-full bg-slate-200/70 animate-pulse" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-24 bg-slate-200/70 animate-pulse rounded" />
                  <div className="h-3 w-16 bg-slate-200/60 animate-pulse rounded" />
                </div>
              </div>
              <div className="h-3.5 w-16 bg-slate-200/60 animate-pulse rounded" />
            </div>
            <div className="h-12 w-full bg-slate-200/60 animate-pulse rounded" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-8 px-4 text-center space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              No reviews received yet
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Customer reviews submitted on your listings will appear here.
            </p>
          </div>
        ) : (
          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              loop: reviews.length > 1,
            }}
            className="w-full"
          >
            {/* Header Controls: Count & Next/Prev Arrows */}
            <div className="flex items-center justify-between mb-3.5">
              <span className="text-xs font-semibold text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {current || 1}
                </span>{" "}
                of {count || reviews.length}
              </span>

              <div className="flex items-center gap-1.5">
                <CarouselPrevious className="static translate-y-0 size-7.5 rounded-lg border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs cursor-pointer" />
                <CarouselNext className="static translate-y-0 size-7.5 rounded-lg border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs cursor-pointer" />
              </div>
            </div>

            {/* Slides Content */}
            <CarouselContent>
              {reviews.map((review) => {
                const authorName = review.reviewer?.name || "Verified Customer";
                const listingName = review.listing?.name || "Business Listing";

                return (
                  <CarouselItem key={review.id} className="basis-full">
                    <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-3 hover:bg-slate-50 transition-colors">
                      {/* Author, Date & Golden Star Rating */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar
                            name={authorName}
                            src={review.reviewer?.avatar_url}
                            className="size-9.75 shrink-0 shadow-2xs"
                            fallbackClassName="bg-indigo-50 border border-indigo-100/90 text-indigo-600 font-bold text-sm"
                          />
                          <div className="min-w-0">
                            <h5 className="text-sm font-bold text-slate-900 leading-tight truncate">
                              {authorName}
                            </h5>
                            <span className="text-xs text-slate-400 font-medium">
                              {formatDate(review.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={cn(
                                "w-3.5 h-3.5",
                                star <= review.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "fill-slate-200 text-slate-200"
                              )}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Comment */}
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic line-clamp-3">
                        &ldquo;{review.comment}&rdquo;
                      </p>

                      {/* Target Listing */}
                      <div className="pt-2.5 flex items-center gap-2 text-xs text-slate-500 border-t border-slate-200/60">
                        <Building2 className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span
                          className="font-medium text-slate-600 truncate"
                          title={listingName}
                        >
                          {listingName}
                        </span>
                      </div>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>

            {/* Dots Indicator */}
            {count > 1 && (
              <div className="flex items-center justify-center gap-1.5 pt-3">
                {Array.from({ length: count }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => api?.scrollTo(i)}
                    className={cn(
                      "h-1.5 rounded-full transition-all cursor-pointer",
                      current === i + 1
                        ? "w-5 bg-indigo-600"
                        : "w-1.5 bg-slate-200 hover:bg-slate-300"
                    )}
                    title={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </Carousel>
        )}
      </div>
    </div>
  );
}
