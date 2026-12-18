import { JsonLd } from "@/components/common";
import { FeaturedContent } from "@/components/features/featured";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata({
  title: "Featured Business Listings in India | OneListy",
  description:
    "Discover top-rated, verified and promoted businesses across India. Compare ratings, services and contact details in one place.",
  path: "/featured",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Featured Listings", path: "/featured" },
]);

export default function FeaturedPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      
      <FeaturedContent />
    </>
  );
}
