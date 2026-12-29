"use client";

import { Container } from "@/components/common";
import { BlogCard, BlogCardSkeleton } from "@/components/features/blog";
import { useBlogs } from "@/services/blog";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function LatestBlogs() {
  const { data: blogsResponse, isLoading } = useBlogs({
    page: 1,
    pageLimit: 3,
  });

  const latestBlogs = blogsResponse?.data ?? [];

  if (!isLoading && latestBlogs.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-slate-50/60 border-t border-slate-100">
      <Container className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-1 tracking-tight">
              Explore Our Blogs &amp; Guides
            </h2>
            <p className="text-slate-500 text-base">
              Practical tips, local SEO strategies, and ideas to grow your business
            </p>
          </div>

          <Link
            href="/blog"
            className="hidden lg:flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-bold text-sm px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
          >
            <span>View All Blogs</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </Container>

      <Container>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <BlogCardSkeleton key={idx} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestBlogs.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        )}

        <div className="text-center mt-10 sm:hidden">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[10px] border-2 border-indigo-200 bg-white text-indigo-600 font-bold text-sm"
          >
            <span>View All Blogs</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </Container>
    </section>
  );
}
