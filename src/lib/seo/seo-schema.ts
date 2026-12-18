import { SEO_CONFIG } from "./seo-config";

export interface BuildBreadcrumbSchemaItem {
  name: string;
  path?: string;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildOrganizationSchema() {
  const baseUrl = SEO_CONFIG.siteUrl;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${baseUrl}/#organization`,
    name: SEO_CONFIG.siteName,
    url: baseUrl,
    logo: {
      "@type": "ImageObject",
      url: `${baseUrl}${SEO_CONFIG.defaultImage}`,
    },
    description: SEO_CONFIG.defaultDescription,
    email: SEO_CONFIG.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: SEO_CONFIG.address.streetAddress,
      addressLocality: SEO_CONFIG.address.city,
      addressRegion: SEO_CONFIG.address.region,
      postalCode: SEO_CONFIG.address.postalCode,
      addressCountry: SEO_CONFIG.address.country,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SEO_CONFIG.email,
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
    sameAs: [...SEO_CONFIG.socialLinks],
  };
}

export function buildWebSiteSchema() {
  const baseUrl = SEO_CONFIG.siteUrl;

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: SEO_CONFIG.siteName,
    alternateName: SEO_CONFIG.siteTagline,
    url: baseUrl,
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/listings?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(items: BuildBreadcrumbSchemaItem[]) {
  const baseUrl = SEO_CONFIG.siteUrl;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: `${baseUrl}${item.path}` } : {}),
    })),
  };
}
