"use client";

import { Container } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useActiveCategories } from "@/services/category";
import {
  usePublicListings,
  type PublicListingSortBy,
} from "@/services/listing";
import { useActiveCities } from "@/services/location";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ListingsGrid } from "./listings-grid";
import { ListingsHero } from "./listings-hero";
import { ListingsSidebar } from "./listings-sidebar";

const ITEMS_PER_PAGE = 9;
const ALLOWED_SORTS: PublicListingSortBy[] = [
  "newest",
  "rating",
  "reviews",
  "views",
];

export function ListingsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data: categories = [] } = useActiveCategories();
  const { data: cities = [] } = useActiveCities();

  // Read URL params safely
  const paramQ = searchParams.get("q") || "";
  const paramCategory = searchParams.get("category") || "";
  const paramCity = searchParams.get("city") || "";
  const paramRating = Math.max(0, Number(searchParams.get("rating")) || 0);
  const paramFeatured = searchParams.get("featured") === "true";
  const rawSort = searchParams.get("sort") || "newest";
  const paramSort: PublicListingSortBy = ALLOWED_SORTS.includes(
    rawSort as PublicListingSortBy
  )
    ? (rawSort as PublicListingSortBy)
    : "newest";
  const paramPage = Math.max(1, Number(searchParams.get("page")) || 1);

  // Local controlled state for Hero inputs
  const [keyword, setKeyword] = useState(paramQ);
  const [city, setCity] = useState(paramCity);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync hero inputs when URL searchParams change
  useEffect(() => {
    setKeyword(paramQ);
    setCity(paramCity);
  }, [paramQ, paramCity]);

  const { data: listingsResponse, isLoading } = usePublicListings({
    page: paramPage,
    pageLimit: ITEMS_PER_PAGE,
    search: paramQ || undefined,
    categorySlug: paramCategory || undefined,
    city: paramCity || undefined,
    minRating: paramRating > 0 ? paramRating : undefined,
    featuredOnly: paramFeatured || undefined,
    sortBy: paramSort,
  });

  const listings = listingsResponse?.data ?? [];
  const totalCount = listingsResponse?.total ?? 0;
  const totalPages = listingsResponse?.totalPages ?? 0;
  const currentPage =
    totalPages > 0 ? Math.min(paramPage, totalPages) : paramPage;

  // Update URL params helper
  const updateParams = useCallback(
    (
      updates: Record<string, string | number | boolean | null | undefined>
    ) => {
      const current = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, val]) => {
        if (
          val === null ||
          val === undefined ||
          val === "" ||
          val === 0 ||
          val === false
        ) {
          current.delete(key);
        } else {
          current.set(key, String(val));
        }
      });

      const queryString = current.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [searchParams, router, pathname]
  );

  // Search submission from Hero
  const handleSearchSubmit = () => {
    updateParams({
      q: keyword.trim() || undefined,
      city: city.trim() || undefined,
      page: 1,
    });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setKeyword("");
    setCity("");
    router.push(pathname, { scroll: false });
  };

  // Resolve display names for dynamic hero heading & breadcrumbs
  const categoryName = categories.find((c) => c.slug === paramCategory)?.name;
  const matchedCity = cities.find(
    (c) =>
      c.slug.toLowerCase() === paramCity.toLowerCase() ||
      c.name.toLowerCase() === paramCity.toLowerCase()
  );
  const cityName = matchedCity?.name;

  return (
    <div className="w-full min-h-screen bg-slate-50/50 pb-20">
      {/* 1. Top Hero Section */}
      <ListingsHero
        keyword={keyword}
        city={city}
        categoryName={categoryName}
        cityName={cityName}
        onKeywordChange={setKeyword}
        onCityChange={setCity}
        onSearchSubmit={handleSearchSubmit}
      />

      {/* 2. Main Content Area */}
      <Container className="pt-8 sm:pt-10">
        {/* Mobile Filter Toggle Button */}
        <div className="lg:hidden mb-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold text-sm shadow-xs"
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-indigo-600" />
              <span>Filters</span>
              {(paramCategory ||
                paramCity ||
                paramRating > 0 ||
                paramFeatured) && (
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
              )}
            </div>
            {mobileFilterOpen ? (
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
          </Button>
        </div>

        {/* 2-Column Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Sidebar */}
          <div
            className={`w-full lg:w-72 shrink-0 ${
              mobileFilterOpen ? "block" : "hidden"
            } lg:block`}
          >
            <ListingsSidebar
              selectedCategory={paramCategory}
              selectedCity={matchedCity?.slug || ""}
              minRating={paramRating}
              featuredOnly={paramFeatured}
              onCategoryChange={(cat) =>
                updateParams({ category: cat, page: 1 })
              }
              onCityChange={(c) => updateParams({ city: c, page: 1 })}
              onRatingChange={(r) => updateParams({ rating: r, page: 1 })}
              onFeaturedChange={(f) => updateParams({ featured: f, page: 1 })}
              onClearFilters={handleClearFilters}
            />
          </div>

          {/* Right Listings Grid */}
          <div className="flex-1 min-w-0 w-full">
            <ListingsGrid
              listings={listings}
              isLoading={isLoading}
              totalCount={totalCount}
              currentPage={currentPage}
              totalPages={totalPages}
              sortBy={paramSort}
              onSortChange={(s) => updateParams({ sort: s, page: 1 })}
              onPageChange={(p) => {
                updateParams({ page: p });
                window.scrollTo({ top: 300, behavior: "smooth" });
              }}
              onClearFilters={handleClearFilters}
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
