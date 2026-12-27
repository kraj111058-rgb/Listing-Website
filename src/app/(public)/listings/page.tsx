import { JsonLd } from "@/components/common";
import { ListingsContent } from "@/components/features/listings";
import {
  INDEX_FOLLOW_ROBOTS,
  NOINDEX_FOLLOW_ROBOTS,
  buildBreadcrumbSchema,
  buildDynamicMetadata,
} from "@/lib/seo";
import { normalizeSlug } from "@/lib/utils";
import { categoryService } from "@/services/category";
import { locationService } from "@/services/location";
import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { Suspense } from "react";

interface ListingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const getFirstParam = (value: string | string[] | undefined): string => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value) && typeof value[0] === "string") return value[0].trim();
  return "";
};

export async function generateMetadata({
  searchParams,
}: ListingsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const hasSearchQuery = Boolean(getFirstParam(params.q));

  return buildDynamicMetadata(
    "/listings",
    hasSearchQuery ? NOINDEX_FOLLOW_ROBOTS : INDEX_FOLLOW_ROBOTS
  );
}

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Listings", path: "/listings" },
]);

export default async function ListingsPage({
  searchParams,
}: ListingsPageProps) {
  const params = await searchParams;
  const category = getFirstParam(params.category);
  const city = getFirstParam(params.city);
  const hasOtherParams = Boolean(
    getFirstParam(params.q) ||
      getFirstParam(params.rating) ||
      getFirstParam(params.featured) ||
      getFirstParam(params.sort) ||
      getFirstParam(params.page)
  );

  // Permanently redirect legacy single-filter URLs to canonical lowercase SEO routes
  if (category && !city && !hasOtherParams) {
    const normalized = normalizeSlug(category);
    const matchedCategory = normalized
      ? await categoryService.getCategoryBySlug(normalized)
      : null;
    if (matchedCategory) {
      permanentRedirect(
        `/listings/category/${encodeURIComponent(matchedCategory.slug)}`
      );
    }
  }

  if (city && !category && !hasOtherParams) {
    const normalized = normalizeSlug(city);
    const matchedCity = normalized
      ? await locationService.getCityBySlug(normalized)
      : null;
    if (matchedCity) {
      permanentRedirect(
        `/listings/city/${encodeURIComponent(matchedCity.slug)}`
      );
    }
  }

  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <Suspense fallback={null}>
        <ListingsContent />
      </Suspense>
    </>
  );
}
