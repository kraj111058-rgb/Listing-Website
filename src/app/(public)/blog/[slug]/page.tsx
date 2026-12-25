import { JsonLd } from "@/components/common";
import { BlogDetailView } from "@/components/features/blog-details";
import {
  INDEX_FOLLOW_ROBOTS,
  NOINDEX_ROBOTS,
  SEO_CONFIG,
  buildBreadcrumbSchema,
} from "@/lib/seo";
import { blogService } from "@/services/blog";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// React cache() deduplicates the request so Supabase query runs only once per render
const getBlog = cache(async (slug: string) => {
  return await blogService.getBlogBySlug(slug);
});

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlog(slug);

  if (!post) {
    return {
      title: "Article Not Found | OneListy",
      description: "The requested article could not be found.",
      robots: NOINDEX_ROBOTS,
    };
  }

  const title = post.meta_title;
  const description = post.meta_description;
  const url = `/blog/${post.slug}`;

  return {
    title,
    description,
    keywords: post.meta_keywords ?? undefined,
    robots: INDEX_FOLLOW_ROBOTS,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "OneListy",
      type: "article",
      publishedTime: post.published_at ?? post.created_at,
      authors: [post.author_profile?.name || "OneListy Team"],
      images: [
        {
          url: post.image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.image],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlog(slug);

  if (!post) {
    notFound();
  }

  // Fetch related posts from the same category
  const relatedResponse = await blogService.getBlogs({
    page: 1,
    pageLimit: 4,
    categoryId: post.category_id,
  });

  const relatedPosts = (relatedResponse?.data ?? [])
    .filter((p) => p.id !== post.id)
    .slice(0, 3);

  // Google Rich Snippet Structured Data (JSON-LD)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.meta_description,
    image: post.image,
    datePublished: post.published_at ?? post.created_at,
    dateModified: post.updated_at,
    author: {
      "@type": "Person",
      name: post.author_profile?.name || "OneListy Team",
      jobTitle: post.author_profile?.role ?? undefined,
    },
    publisher: {
      "@id": `${SEO_CONFIG.siteUrl}/#organization`,
      "@type": "Organization",
      name: SEO_CONFIG.siteName,
      logo: {
        "@type": "ImageObject",
        url: `${SEO_CONFIG.siteUrl}${SEO_CONFIG.defaultImage}`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SEO_CONFIG.siteUrl}/blog/${post.slug}`,
    },
    keywords: post.meta_keywords ?? undefined,
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbSchema} />

      <BlogDetailView post={post} relatedPosts={relatedPosts} />
    </>
  );
}
