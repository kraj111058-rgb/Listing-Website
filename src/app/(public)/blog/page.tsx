import type { Metadata } from "next";
import { JsonLd } from "@/components/common";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { BlogContent } from "@/components/features/blog";

export const metadata: Metadata = buildPageMetadata({
  title: "Business Listing & Local SEO Blog | OneListy",
  description:
    "Practical guides on business listings, local SEO, Google Business Profile and growing your business online in India.",
  path: "/blog",
});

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
