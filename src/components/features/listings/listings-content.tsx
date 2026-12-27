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
import { useCallback, useState } from "react";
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

interface ListingsContentProps {
  routeCategorySlug?: string;
  initialCategoryName?: string;
  routeCitySlug?: string;
  initialCityName?: string;
}

export function ListingsContent({
  routeCategorySlug,
  initialCategoryName,
  routeCitySlug,
  initialCityName,
}: ListingsContentProps = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data: categories = [] } = useActiveCategories();
  const { data: cities = [] } = useActiveCities();

  const isCategoryRoute = Boolean(routeCategorySlug);
  const isCityRoute = Boolean(routeCitySlug);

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

  const activeCategory = routeCategorySlug || paramCategory;
  const activeCity = routeCitySlug || paramCity;
  const matchedCity = cities.find(
    (c) =>
      c.slug.toLowerCase() === activeCity.toLowerCase() ||
      c.name.toLowerCase() === activeCity.toLowerCase()
  );
  const cityName = matchedCity?.name || initialCityName;
  const matchedCitySlug = matchedCity?.slug;
  const cityInputDefault = isCityRoute
    ? initialCityName || routeCitySlug || ""
    : matchedCity?.name || paramCity;

  const hasActiveFilters = Boolean(
    (!isCategoryRoute && paramCategory) ||
      (!isCityRoute && paramCity) ||
      paramRating > 0 ||
      paramFeatured
  );

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const { data: listingsResponse, isLoading } = usePublicListings({
    page: paramPage,
    pageLimit: ITEMS_PER_PAGE,
    search: paramQ || undefined,
    categorySlug: activeCategory || undefined,
    city: activeCity || undefined,
    minRating: paramRating > 0 ? paramRating : undefined,
    featuredOnly: paramFeatured || undefined,
    sortBy: paramSort,
  });

  const listings = listingsResponse?.data ?? [];
  const totalCount = listingsResponse?.total ?? 0;
  const totalPages = listingsResponse?.totalPages ?? 0;
  const currentPage =
    totalPages > 0 ? Math.min(paramPage, totalPages) : paramPage;

  // Resolve display name for dynamic hero heading & breadcrumbs
  const categoryName =
    categories.find((c) => c.slug === activeCategory)?.name ||
    initialCategoryName;

  // Build URL helper for clean path + query updates
  const buildUrl = useCallback(
    (
      targetPath: string,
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
      return queryString ? `${targetPath}?${queryString}` : targetPath;
    },
    [searchParams]
  );

  // Update query params on current pathname
  const updateParams = useCallback(
    (
      updates: Record<string, string | number | boolean | null | undefined>
    ) => {
      router.push(buildUrl(pathname, updates), { scroll: false });
    },
    [buildUrl, pathname, router]
  );

  // Category filter change (clean path on /listings & /listings/category/[slug]; query param on /listings/city/[slug])
  const handleCategoryChange = useCallback(
    (newCat: string) => {
      if (isCityRoute) {
        updateParams({ category: newCat, page: 1 });
        return;
      }

      if (newCat) {
        router.push(
          buildUrl(`/listings/category/${encodeURIComponent(newCat)}`, {
            category: undefined,
            page: 1,
          }),
          { scroll: false }
        );
        return;
      }

      if (matchedCitySlug) {
        router.push(
          buildUrl(`/listings/city/${encodeURIComponent(matchedCitySlug)}`, {
            category: undefined,
            city: undefined,
            page: 1,
          }),
          { scroll: false }
        );
        return;
      }

      router.push(
        buildUrl("/listings", {
          category: undefined,
          page: 1,
        }),
        { scroll: false }
      );
    },
    [buildUrl, isCityRoute, matchedCitySlug, router, updateParams]
  );

  // City filter change (clean path on /listings & /listings/city/[slug]; query param on /listings/category/[slug])
  const handleCityChange = useCallback(
    (newCity: string) => {
      if (isCategoryRoute) {
        updateParams({ city: newCity, page: 1 });
        return;
      }

      if (newCity) {
        router.push(
          buildUrl(`/listings/city/${encodeURIComponent(newCity)}`, {
            city: undefined,
            page: 1,
          }),
          { scroll: false }
        );
        return;
      }

      if (activeCategory) {
        router.push(
          buildUrl(`/listings/category/${encodeURIComponent(activeCategory)}`, {
            category: undefined,
            city: undefined,
            page: 1,
          }),
          { scroll: false }
        );
        return;
      }

      router.push(
        buildUrl("/listings", {
          city: undefined,
          page: 1,
        }),
        { scroll: false }
      );
    },
    [activeCategory, buildUrl, isCategoryRoute, router, updateParams]
  );

  // Search submission from Hero
  const handleSearchSubmit = (
    submittedKeyword: string,
    submittedCity: string
  ) => {
    const trimmedKeyword = submittedKeyword.trim();
    const trimmedCity = submittedCity.trim();

    if (isCityRoute) {
      if (!trimmedCity) {
        const target = activeCategory
          ? `/listings/category/${encodeURIComponent(activeCategory)}`
          : "/listings";
        router.push(
          buildUrl(target, {
            q: trimmedKeyword || undefined,
            city: undefined,
            category: undefined,
            page: 1,
          }),
          { scroll: false }
        );
        return;
      }

      const typedMatchedCity = cities.find(
        (c) =>
          c.slug.toLowerCase() === trimmedCity.toLowerCase() ||
          c.name.toLowerCase() === trimmedCity.toLowerCase()
      );
      if (
        typedMatchedCity &&
        typedMatchedCity.slug.toLowerCase() !== routeCitySlug?.toLowerCase()
      ) {
        router.push(
          buildUrl(
            `/listings/city/${encodeURIComponent(typedMatchedCity.slug)}`,
            {
              q: trimmedKeyword || undefined,
              city: undefined,
              page: 1,
            }
          ),
          { scroll: false }
        );
        return;
      }

      if (!typedMatchedCity) {
        const isSameRouteCity =
          trimmedCity.toLowerCase() === routeCitySlug?.toLowerCase() ||
          trimmedCity.toLowerCase() === initialCityName?.toLowerCase();

        if (!isSameRouteCity) {
          const target = activeCategory
            ? `/listings/category/${encodeURIComponent(activeCategory)}`
            : "/listings";
          router.push(
            buildUrl(target, {
              q: trimmedKeyword || undefined,
              city: trimmedCity,
              category: undefined,
              page: 1,
            }),
            { scroll: false }
          );
          return;
        }
      }

      updateParams({
        q: trimmedKeyword || undefined,
        page: 1,
      });
      return;
    }

    updateParams({
      q: trimmedKeyword || undefined,
      city: trimmedCity || undefined,
      page: 1,
    });
  };

  // Clear query filters while staying on the current route
  const handleClearFilters = () => {
    router.push(pathname, { scroll: false });
  };

  return (
    <div className="w-full min-h-screen bg-slate-50/50 pb-20">
      {/* 1. Top Hero Section */}
      <ListingsHero
        key={`${paramQ}::${cityInputDefault}`}
        initialKeyword={paramQ}
        initialCity={cityInputDefault}
        categoryName={categoryName}
        cityName={cityName}
        isCategoryPage={isCategoryRoute}
        isCityPage={isCityRoute}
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
              {hasActiveFilters && (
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
              selectedCategory={activeCategory}
              selectedCity={matchedCity?.slug || routeCitySlug || ""}
              minRating={paramRating}
              featuredOnly={paramFeatured}
              hasActiveFilters={hasActiveFilters}
              onCategoryChange={handleCategoryChange}
              onCityChange={handleCityChange}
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
              hasActiveFilters={hasActiveFilters}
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
