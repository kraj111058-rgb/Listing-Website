"use client";

import Link from "next/link";
import { Crown, ArrowRight } from "lucide-react";
import {
  FeaturedListingCard,
  FeaturedListingCardSkeleton,
  AppPagination,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import type { ListingWithRelations } from "@/services/listing";

interface FeaturedListProps {
  items: ListingWithRelations[];
  isLoading?: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function FeaturedList({
  items,
  isLoading = false,
  currentPage,
  totalPages,
  onPageChange,
}: FeaturedListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <FeaturedListingCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mb-4">
          <Crown size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">
          No Featured Businesses Yet
        </h2>
        <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          Featured business listings will appear here once promoted plans are
          active. Want to showcase your business at the top?
        </p>
        <Link href="/advertise">
          <Button
            type="button"
            className="px-6 py-2.5 rounded-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/20 h-11 cursor-pointer inline-flex items-center gap-2"
          >
            <span>Explore Advertising Plans</span>
            <ArrowRight size={15} />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
        {items.map((item) => (
          <FeaturedListingCard key={item.id} item={item} />
        ))}
      </div>

      {totalPages > 1 && (
        <AppPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
