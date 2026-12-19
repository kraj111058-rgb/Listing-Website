import { JsonLd } from "@/components/common";
import { ListingsContent } from "@/components/features/listings";
import { buildBreadcrumbSchema, buildDynamicMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { Suspense } from "react";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildDynamicMetadata("/listings");
}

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
