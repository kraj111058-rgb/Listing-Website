import { JsonLd } from "@/components/common";
import { ListingsContent } from "@/components/features/listings";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = buildPageMetadata({
  title: "Business Listings in India – Search by City & Category | OneListy",
  description:
    "Search verified business listings across India. Filter by city and category, compare ratings and contact businesses directly.",
  path: "/listings",
  keywords: [
    "business listing india",
    "business listing website",
    "local business listing india",
    "free business listing",
    "indian business directory",
    "OneListy",
  ],
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Listings", path: "/listings" },
]);

export default function ListingsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <Suspense fallback={null}>
        <ListingsContent />
      </Suspense>
    </>
  );
}
