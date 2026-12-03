import { cache } from "react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingDetailContent } from "@/components/features/listing-details";
import { listingService, normalizeExternalUrl } from "@/services/listing";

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
      robots: { index: false, follow: false },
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
      normalizeExternalUrl(listing.website),
      normalizeExternalUrl(listing.facebook),
      normalizeExternalUrl(listing.instagram),
      normalizeExternalUrl(listing.twitter),
      normalizeExternalUrl(listing.linkedin),
      normalizeExternalUrl(listing.youtube),
    ].filter(Boolean)
    : [];

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") || "";
  const listingUrl = listing ? `${baseUrl}/listings/${listing.slug}` : "";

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

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <Suspense fallback={null}>
        <ListingDetailContent listing={listing} />
      </Suspense>
    </>
  );
}
