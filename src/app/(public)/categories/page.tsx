import type { Metadata } from "next";
import { JsonLd } from "@/components/common";
import { buildBreadcrumbSchema, buildDynamicMetadata } from "@/lib/seo";
import { CategoriesContent } from "@/components/features/categories";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildDynamicMetadata("/categories");
}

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
