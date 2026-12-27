import { seoService } from "@/services/seo";
import type { Metadata } from "next";
import { cache } from "react";
import { SEO_CONFIG, STATIC_PAGE_SEO_FALLBACK } from "./seo-config";

export const INDEX_FOLLOW_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
  },
};

export const NOINDEX_FOLLOW_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: true,
  googleBot: {
    index: false,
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
  robots?: NonNullable<Metadata["robots"]>;
}

const getCachedSeoByPath = cache(async (path: string) => {
  return seoService.getSeoByPath(path);
});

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
  robots = INDEX_FOLLOW_ROBOTS,
}: BuildPageMetadataProps): Metadata {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const resolvedAlt = imageAlt || title || SEO_CONFIG.defaultImageAlt;

  return {
    title,
    description,
    keywords: keywords?.length ? keywords : [...SEO_CONFIG.defaultKeywords],
    robots,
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

/**
 * Fetches dynamic SEO metadata from Supabase (public.seo_pages) by route path.
 */
export async function buildDynamicMetadata(
  path: string,
  robots?: NonNullable<Metadata["robots"]>
): Promise<Metadata> {
  const dbSeo = await getCachedSeoByPath(path);
  const fallback = STATIC_PAGE_SEO_FALLBACK[path];
  const dbKeywords = dbSeo?.meta_keywords
    ?.split(",")
    .map((kw) => kw.trim())
    .filter(Boolean);

  return buildPageMetadata({
    title: dbSeo?.meta_title || fallback?.title,
    description: dbSeo?.meta_description || fallback?.description,
    path,
    keywords: dbKeywords?.length ? dbKeywords : fallback?.keywords,
    robots,
  });
}
