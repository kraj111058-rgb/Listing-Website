"use client";

import Link from "next/link";
import { Crown, ChevronRight, ArrowRight, Tag } from "lucide-react";
import {
  Container,
  FeaturedListingCard,
  FeaturedListingCardSkeleton,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { useActiveCategories } from "@/services/category";
import { usePublicListings } from "@/services/listing";

interface TagLink {
  key: string;
  label: string;
  href: string;
}

export default function FeaturedListings() {
  const { data: featuredResponse, isLoading } = usePublicListings({
    page: 1,
    pageLimit: 4,
    featuredOnly: true,
    sortBy: "featured",
  });

  const { data: activeCategories = [], isLoading: isCategoriesLoading } = useActiveCategories({
      pageLimit: 12,
  });

  const featuredItems = featuredResponse?.data ?? [];

  if (!isLoading && featuredItems.length === 0) {
    return null;
  }

  // Build unique sidebar tag/category links from live featured listings and active categories
  const popularTagLinks: TagLink[] = [];
  const seenLabels = new Set<string>();

  for (const listing of featuredItems) {
    for (const rawTag of listing.tags ?? []) {
      const tag = rawTag.trim();
      const normalized = tag.toLowerCase();
      if (!tag || seenLabels.has(normalized)) continue;
      seenLabels.add(normalized);
      popularTagLinks.push({
        key: `tag-${normalized}`,
        label: tag,
        href: `/listings?q=${encodeURIComponent(tag)}`,
      });
      if (popularTagLinks.length >= 12) break;
    }
    if (popularTagLinks.length >= 12) break;
  }

  if (popularTagLinks.length < 12) {
    for (const category of activeCategories) {
      const normalized = category.name.trim().toLowerCase();
      if (!normalized || seenLabels.has(normalized)) continue;
      seenLabels.add(normalized);
      popularTagLinks.push({
        key: `cat-${category.id || category.slug}`,
        label: category.name,
        href: `/listings?category=${category.slug}`,
      });
      if (popularTagLinks.length >= 12) break;
    }
  }

  return (
    <section className="py-20 overflow-x-clip bg-white">
      {/* Header */}
      <Container className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Crown size={18} className="text-amber-500" />
              <span className="text-sm font-bold text-amber-600 uppercase tracking-wider">
                Premium
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-1 tracking-tight">
              Featured Listings
            </h2>
            <p className="text-slate-500 text-base">
              Verified and promoted by business owners
            </p>
          </div>

          <Link
            href="/featured"
            className="hidden lg:flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-bold text-sm px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            <span>View All</span>
            <ChevronRight size={16} />
          </Link>
        </div>
      </Container>

      {/* Content Layout: 70% Wide Cards + 30% Sticky Tags Sidebar */}
      <Container>
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column: Wide Listing Cards (2 columns from sm to lg, horizontal list at lg+) */}
          <div className="w-full lg:w-[70%] space-y-6">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <FeaturedListingCardSkeleton key={idx} />
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
                  {featuredItems.map((item) => (
                    <FeaturedListingCard key={item.id} item={item} />
                  ))}
                </div>

                <div className="text-center pt-2">
                  <Link
                    href="/featured"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-[10px] border-2 border-indigo-200 bg-white text-indigo-600 hover:border-indigo-400 hover:bg-slate-50 font-bold text-sm transition-all"
                  >
                    <span>Show More Featured Listings</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Popular Tags Sidebar */}
          <div className="w-full lg:w-[30%] hidden lg:block">
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 sticky top-28">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-base">
                <Tag size={18} className="text-indigo-600" />
                <span>Popular Tags</span>
              </h3>

              <div className="flex flex-wrap gap-2">
                {(isLoading || isCategoriesLoading) &&
                popularTagLinks.length === 0
                  ? Array.from({ length: 8 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-7 w-24 bg-slate-200/70 rounded-full animate-pulse"
                      />
                    ))
                  : popularTagLinks.map((tag) => (
                      <Link key={tag.key} href={tag.href}>
                        <Badge
                          variant="outline"
                          className="px-3 py-1.5 bg-white border-slate-200 text-slate-700 text-xs font-medium rounded-full hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-colors shadow-2xs cursor-pointer"
                        >
                          {tag.label}
                        </Badge>
                      </Link>
                    ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
