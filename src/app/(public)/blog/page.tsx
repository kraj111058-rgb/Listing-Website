import type { Metadata } from "next";
import { JsonLd } from "@/components/common";
import { buildBreadcrumbSchema, buildDynamicMetadata } from "@/lib/seo";
import { BlogContent } from "@/components/features/blog";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildDynamicMetadata("/blog");
}

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
]);

export default function BlogPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <BlogContent />
    </>
  );
}
