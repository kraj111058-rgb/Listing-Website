"use client";

import { useState } from "react";
import { Container } from "@/components/common";
import { usePublicListings } from "@/services/listing";
import { FeaturedHero } from "./featured-hero";
import { FeaturedList } from "./featured-list";
import { FeaturedSidebar } from "./featured-sidebar";
import { FeaturedBottomCta } from "./featured-bottom-cta";

const ITEMS_PER_PAGE = 6;

export function FeaturedContent() {
  const [page, setPage] = useState(1);

  const { data: featuredResponse, isLoading } = usePublicListings({
    page,
    pageLimit: ITEMS_PER_PAGE,
    featuredOnly: true,
    sortBy: "featured",
  });

  const items = featuredResponse?.data ?? [];
  const totalCount = featuredResponse?.total ?? 0;
  const totalPages = featuredResponse?.totalPages ?? 0;
  const currentPage =
    totalPages > 0 ? Math.min(page, totalPages) : page;

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full flex flex-col">
      <FeaturedHero totalCount={totalCount} isLoading={isLoading} />

      <section className="py-12 md:py-16">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Featured Listings Cards & Pagination */}
            <main className="lg:col-span-8">
              <FeaturedList
                items={items}
                isLoading={isLoading}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </main>

            {/* Right Column: Sticky Spotlight & Category Widget */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <FeaturedSidebar />
            </div>
          </div>
        </Container>
      </section>

      <FeaturedBottomCta />
    </div>
  );
}

export { FeaturedContent as FeaturedSection };
