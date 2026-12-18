import type { Metadata } from "next";
import { SEO_CONFIG } from "./seo-config";

export const INDEX_FOLLOW_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
  },
};

export const NOINDEX_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

export interface BuildPageMetadataProps {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  image?: string;
  imageAlt?: string;
}

/**
 * Builds consistent SEO metadata (title, description, keywords, robots,
 * alternates, openGraph, and twitter) for Next.js App Router pages.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
  image = SEO_CONFIG.defaultImage,
  imageAlt,
}: BuildPageMetadataProps): Metadata {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const resolvedAlt = imageAlt || title || SEO_CONFIG.defaultImageAlt;

  return {
    title,
    description,
    keywords: keywords?.length ? keywords : [...SEO_CONFIG.defaultKeywords],
    robots: INDEX_FOLLOW_ROBOTS,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      siteName: SEO_CONFIG.siteName,
      locale: "en_IN",
      type,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: resolvedAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
