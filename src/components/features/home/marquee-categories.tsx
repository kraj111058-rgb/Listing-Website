"use client";

import { Container } from "@/components/common";
import { useActiveCategories } from "@/services/category";
import { useActiveCities } from "@/services/location";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface MarqueeItem {
  id?: string | number;
  name: string;
  slug: string;
}

interface MarqueeRowProps {
  items: MarqueeItem[];
  hrefPrefix: string;
  reverse?: boolean;
  duration: string;
}

/**
 * Scales animation duration to item count and label length so every marquee
 * row drifts at the same visual pixels-per-second speed.
 */
function getMarqueeDuration(items: MarqueeItem[]): string {
  if (items.length === 0) return "90s";
  const units = items.reduce((sum, item) => sum + item.name.trim().length + 8, 0);
  return `${Math.max(45, Math.round(units * 0.35))}s`;
}

function MarqueeRow({ items, hrefPrefix, reverse = false, duration }: MarqueeRowProps) {
  if (items.length === 0) return null;

  return (
    <div className="group relative flex overflow-x-hidden py-0.5">
      <div
        style={{ animationDuration: duration }}
        className={`flex w-max ${
          reverse ? "animate-marquee-scroll-reverse" : "animate-marquee-scroll"
        } group-hover:paused`}
      >
        {[0, 1].map((cycle) => (
          <div key={cycle} className="flex gap-3 px-1.5 shrink-0">
            {items.map((item) => (
              <Link
                key={`${cycle}-${item.id || item.slug}`}
                href={`${hrefPrefix}${item.slug}`}
                className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-700 hover:text-indigo-600 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 px-5 py-2.5 rounded-full transition-all shadow-xs"
              >
                {item.name}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MarqueeCategories() {
  const { data: categories = [] } = useActiveCategories();
  const { data: row2Cities = [] } = useActiveCities();
  const half = Math.ceil(categories.length / 2);
  const row1Categories = categories.slice(0, half);
  const row3Categories = categories.slice(half);

  const row1Duration = getMarqueeDuration(row1Categories);
  const row2Duration = getMarqueeDuration(row2Cities);
  const row3Duration = getMarqueeDuration(row3Categories);

  return (
    <section className="py-12 bg-slate-50 border-t border-slate-200 overflow-hidden">
      <Container>
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
            Browse Popular Categories &amp; Cities
          </h2>
          <Link
            href="/categories"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors shrink-0"
          >
            <span>All Categories</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* 3 Marquee Rows Container with Gradient Edge Fades */}
        <div className="relative overflow-x-hidden mb-7 py-2 space-y-3.5">
          {/* Edge Fade Gradients */}
          <div className="absolute top-0 left-0 w-16 sm:w-24 h-full bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
          <div className="absolute top-0 right-0 w-16 sm:w-24 h-full bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

          <MarqueeRow
            items={row1Categories}
            hrefPrefix="/listings?category="
            duration={row1Duration}
          />
          <MarqueeRow
            items={row2Cities}
            hrefPrefix="/listings?city="
            reverse
            duration={row2Duration}
          />
          <MarqueeRow
            items={row3Categories}
            hrefPrefix="/listings?category="
            duration={row3Duration}
          />
        </div>

        {/* Bottom SEO Info Bar */}
        <div className="pt-5 border-t border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed max-w-3xl">
            <strong className="text-slate-800 font-bold">OneListy</strong> is India&apos;s free{" "}
            <strong className="text-slate-700 font-semibold">business listing website</strong> — helping local businesses get discovered online with verified profiles, customer reviews, and direct inquiries across Indian cities and categories.
          </p>
          <Link
            href="/dashboard/create-listing"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-indigo-600 hover:text-indigo-700 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 px-4 py-2 rounded-lg transition-colors shadow-2xs shrink-0 self-start md:self-auto"
          >
            <span>List Your Business Free</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </Container>
    </section>
  );
}
