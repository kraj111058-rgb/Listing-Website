import { JsonLd } from "@/components/common";
import { ListingsContent } from "@/components/features/listings";
import {
  NOINDEX_ROBOTS,
  buildBreadcrumbSchema,
  buildPageMetadata,
} from "@/lib/seo";
import { categoryService } from "@/services/category";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";

interface CategoryListingsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 60;

const getCategory = cache(async (slug: string) => {
  return categoryService.getCategoryBySlug(slug);
});

export async function generateMetadata({
  params,
}: CategoryListingsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    return {
      title: "Category Not Found | OneListy",
      description: "The requested business category could not be found on OneListy.",
      robots: NOINDEX_ROBOTS,
    };
  }

  const keywords = category.meta_keywords
    ?.split(",")
    .map((kw) => kw.trim())
    .filter(Boolean);

  return buildPageMetadata({
    title: category.meta_title,
    description: category.meta_description,
    path: `/listings/category/${category.slug}`,
    keywords,
  });
}

export default async function CategoryListingsPage({
  params,
}: CategoryListingsPageProps) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: category.name, path: `/listings/category/${category.slug}` },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <Suspense fallback={null}>
        <ListingsContent
          routeCategorySlug={category.slug}
          initialCategoryName={category.name}
        />
      </Suspense>
    </>
  );
}
