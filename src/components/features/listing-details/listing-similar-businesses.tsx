"use client";

import { ListingCard } from "@/components/common";
import {
  useSimilarPublicListings,
  type ListingWithRelations,
} from "@/services/listing";
import { ArrowRight, Building2 } from "lucide-react";
import Link from "next/link";

interface ListingSimilarBusinessesProps {
  currentListing: ListingWithRelations;
}

export function ListingSimilarBusinesses({
  currentListing,
}: ListingSimilarBusinessesProps) {
  const { data: similar = [], isLoading } = useSimilarPublicListings(
    currentListing.id,
    currentListing.category_id,
    currentListing.city_id,
    4
  );

  if (isLoading) {
    return (
      <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-slate-200/80">
        <section className="space-y-6">
          <div className="h-8 w-56 bg-slate-200/70 animate-pulse rounded-lg" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden h-80 animate-pulse"
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (similar.length === 0) return null;

  const categoryName = currentListing.category?.name || "this category";
  const categorySlug = currentListing.category?.slug;
  const cityName = currentListing.city?.name;
  const isAllSameCity = Boolean(
    cityName && similar.every((item) => item.city_id === currentListing.city_id)
  );

  return (
    <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-slate-200/80">
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-bold text-xl sm:text-2xl lg:text-3xl text-slate-900 tracking-tight flex items-center gap-2.5">
              <Building2 size={24} className="text-indigo-600" />
              <span>Similar Businesses</span>
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Discover other verified {categoryName} businesses{" "}
              {isAllSameCity ? `in ${cityName}` : "across India"}
            </p>
          </div>

          <Link
            href={
              categorySlug ? `/listings?category=${categorySlug}` : "/listings"
            }
            className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-bold text-sm hover:underline transition-colors w-fit"
          >
            <span>View All in {categoryName}</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {similar.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
