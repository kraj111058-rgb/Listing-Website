"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container, ListingCard } from "@/components/common";
import { usePublicListings } from "@/services/listing";

export default function RecentListings() {
  const { data: listingsResponse, isLoading } = usePublicListings({
    page: 1,
    pageLimit: 4,
    sortBy: "newest",
  });

  const recentListings = listingsResponse?.data ?? [];

  if (!isLoading && recentListings.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-slate-50/60 border-t border-slate-100">
      <Container className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-1 tracking-tight">
              Recent Listings
            </h2>
            <p className="text-slate-500 text-base">
              Newly added businesses on our platform
            </p>
          </div>

          <Link
            href="/listings"
            className="hidden lg:flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-bold text-sm px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            <span>Browse All Listings</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </Container>

      <Container>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col"
            >
              <div className="h-56 bg-slate-200/70 animate-pulse" />
              <div className="p-5 space-y-3 flex-1">
                <div className="flex items-center justify-between">
                  <div className="h-5 w-24 bg-slate-200/70 animate-pulse rounded-full" />
                  <div className="h-5 w-16 bg-slate-200/60 animate-pulse rounded" />
                </div>
                <div className="h-4 w-20 bg-slate-200/60 animate-pulse rounded" />
                <div className="h-5 w-3/4 bg-slate-200/70 animate-pulse rounded" />
                <div className="h-4 w-full bg-slate-200/60 animate-pulse rounded" />
                <div className="h-4 w-2/3 bg-slate-200/60 animate-pulse rounded" />
              </div>
              <div className="p-5 pt-3 border-t border-slate-100">
                <div className="h-8.5 w-full bg-slate-200/70 animate-pulse rounded-[10px]" />
              </div>
            </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recentListings.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        )}

        <div className="text-center mt-10 sm:hidden">
          <Link
            href="/listings"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[10px] border-2 border-indigo-200 bg-white text-indigo-600 font-bold text-sm"
          >
            <span>Browse All Listings</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </Container>
    </section>
  );
}
