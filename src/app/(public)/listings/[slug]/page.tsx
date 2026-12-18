import { JsonLd } from "@/components/common";
import { ListingDetailContent } from "@/components/features/listing-details";
import {
  buildBreadcrumbSchema,
  INDEX_FOLLOW_ROBOTS,
  NOINDEX_ROBOTS,
  SEO_CONFIG,
} from "@/lib/seo";
import { listingService, normalizeExternalUrl } from "@/services/listing";
import type { Metadata } from "next";
import { cache, Suspense } from "react";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

const getListing = cache(async (slug: string) => {
  return listingService.getPublicListingBySlug(slug);
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListing(slug);

  if (!listing) {
    return {
      title: "Listing Not Found | OneListy",
      description: "The requested business listing could not be found on OneListy.",
      robots: NOINDEX_ROBOTS,
    };
  }

  const title = listing.meta_title || listing.name;
  const description = listing.meta_description || listing.short_description;
  const keywords = listing.meta_keywords;
  const url = `/listings/${listing.slug}`;

  return {
    title,
    description,
    keywords,
    robots: INDEX_FOLLOW_ROBOTS,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "OneListy",
      type: "website",
      images: [
        {
          url: listing.logo,
          width: 1200,
          height: 630,
          alt: listing.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [listing.logo],
    },
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const listing = await getListing(slug);

  const sameAs = listing
    ? [
      normalizeExternalUrl(listing.facebook),
      normalizeExternalUrl(listing.instagram),
      normalizeExternalUrl(listing.twitter),
      normalizeExternalUrl(listing.linkedin),
      normalizeExternalUrl(listing.youtube),
    ].filter(Boolean)
    : [];

  const listingUrl = listing
    ? `${SEO_CONFIG.siteUrl}/listings/${listing.slug}`
    : "";

  const jsonLd = listing
    ? {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: listing.name,
      description: listing.meta_description,
      url: listingUrl,
      image: listing.logo,
      telephone: listing.phone,
      email: listing.email,
      sameAs: sameAs.length > 0 ? sameAs : undefined,
      address: {
        "@type": "PostalAddress",
        streetAddress: listing.address,
        addressLocality: listing.city?.name || undefined,
        addressRegion: listing.state?.name || undefined,
        postalCode: listing.pincode,
        addressCountry: "IN",
      },
      geo:
        listing.latitude != null && listing.longitude != null
          ? {
            "@type": "GeoCoordinates",
            latitude: listing.latitude,
            longitude: listing.longitude,
          }
          : undefined,
      aggregateRating:
        listing.reviews_count > 0 && listing.rating > 0
          ? {
            "@type": "AggregateRating",
            ratingValue: Number(listing.rating),
            reviewCount: listing.reviews_count,
          }
          : undefined,
    }
    : null;

  const breadcrumbSchema = listing
    ? buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Listings", path: "/listings" },
        ...(listing.category?.slug
          ? [
              {
                name: listing.category.name,
                path: `/listings?category=${listing.category.slug}`,
              },
            ]
          : []),
        { name: listing.name, path: `/listings/${listing.slug}` },
      ])
    : null;

  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      {breadcrumbSchema && <JsonLd data={breadcrumbSchema} />}
      <Suspense fallback={null}>
        <ListingDetailContent listing={listing} />
      </Suspense>
    </>
  );
}
