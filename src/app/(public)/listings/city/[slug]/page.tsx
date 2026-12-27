import { JsonLd } from "@/components/common";
import { ListingsContent } from "@/components/features/listings";
import {
  NOINDEX_ROBOTS,
  buildBreadcrumbSchema,
  buildPageMetadata,
} from "@/lib/seo";
import { locationService } from "@/services/location";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";

interface CityListingsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 60;

const getCity = cache(async (slug: string) => {
  return locationService.getCityBySlug(slug);
});

export async function generateMetadata({
  params,
}: CityListingsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const city = await getCity(slug);

  if (!city) {
    return {
      title: "City Not Found | OneListy",
      description: "The requested city directory could not be found on OneListy.",
      robots: NOINDEX_ROBOTS,
    };
  }

  const keywords = city.meta_keywords
    ?.split(",")
    .map((kw) => kw.trim())
    .filter(Boolean);

  return buildPageMetadata({
    title: city.meta_title,
    description: city.meta_description,
    path: `/listings/city/${city.slug}`,
    keywords,
  });
}

export default async function CityListingsPage({
  params,
}: CityListingsPageProps) {
  const { slug } = await params;
  const city = await getCity(slug);

  if (!city) {
    notFound();
  }

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Listings", path: "/listings" },
    { name: city.name, path: `/listings/city/${city.slug}` },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <Suspense fallback={null}>
        <ListingsContent
          routeCitySlug={city.slug}
          initialCityName={city.name}
        />
      </Suspense>
    </>
  );
}
