import type { Metadata } from "next";
import { JsonLd } from "@/components/common";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { CategoriesContent } from "@/components/features/categories";

export const metadata: Metadata = buildPageMetadata({
  title: "All Business Categories in India | OneListy",
  description:
    "Explore all business categories across India: restaurants, healthcare, real estate, IT, education and more. Find trusted local businesses in your city.",
  path: "/categories",
  keywords: [
    "business categories india",
    "business listing categories",
    "local business types india",
    "business directory categories",
    "free business listing sites",
    "free business listing sites in india",
    "indian business directory",
  ],
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Categories", path: "/categories" },
]);

export default function CategoriesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <CategoriesContent />
    </>
  );
}
