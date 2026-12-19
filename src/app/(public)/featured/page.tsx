import { JsonLd } from "@/components/common";
import { FeaturedContent } from "@/components/features/featured";
import { buildBreadcrumbSchema, buildDynamicMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildDynamicMetadata("/featured");
}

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
