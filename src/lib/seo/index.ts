export { SEO_CONFIG } from "./seo-config";

export {
  INDEX_FOLLOW_ROBOTS,
  NOINDEX_FOLLOW_ROBOTS,
  NOINDEX_ROBOTS,
  buildPageMetadata,
  buildDynamicMetadata,
  type BuildPageMetadataProps,
} from "./seo-metadata";

export {
  serializeJsonLd,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildBreadcrumbSchema,
  type BuildBreadcrumbSchemaItem,
} from "./seo-schema";
