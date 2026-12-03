"use client";

import { SelectWithLabel } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ListingServiceProductData } from "@/services/services-products";
import { Briefcase, Search, SearchX, Send, X } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

interface ListingServicesProductsProps {
  listingName: string;
  items: ListingServiceProductData[];
  isLoading?: boolean;
  onInquire: (serviceName: string) => void;
}

function formatPrice(price?: number | null): string {
  if (price === undefined || price === null) return "Quote on Request";
  if (Number(price) === 0) return "Free";
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

export function ListingServicesProducts({
  listingName,
  items,
  isLoading = false,
  onInquire,
}: ListingServicesProductsProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Dynamic category dropdown options extracted from available items
  const categoryOptions = useMemo(() => {
    const cats = Array.from(
      new Set(items.map((i) => i.category).filter(Boolean))
    ) as string[];
    if (cats.length <= 1) return [];
    return [
      { value: "All", label: `All Categories (${items.length})` },
      ...cats.map((cat) => {
        const count = items.filter((i) => i.category === cat).length;
        return { value: cat, label: `${cat} (${count})` };
      }),
    ];
  }, [items]);

  // Filtered items based on active category and search query
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }

      const query = searchQuery.trim().toLowerCase();
      if (!query) return true;

      return (
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query)) ||
        (item.price !== undefined &&
          item.price !== null &&
          item.price.toString().includes(query))
      );
    });
  }, [items, activeCategory, searchQuery]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-6">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="h-7 w-52 bg-slate-200/70 animate-pulse rounded-lg" />
          <div className="h-6 w-28 bg-slate-200/60 animate-pulse rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200/90 overflow-hidden bg-white"
            >
              <div className="h-44 sm:h-48 bg-slate-200/70 animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-24 bg-slate-200/60 animate-pulse rounded" />
                <div className="h-5 w-3/4 bg-slate-200/70 animate-pulse rounded" />
                <div className="h-4 w-full bg-slate-200/60 animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
        <div className="space-y-1">
          <h2 className="font-bold text-xl sm:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
            <Briefcase size={22} className="text-indigo-600" />
            <span>Services &amp; Products</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl leading-relaxed">
            Directly listed by{" "}
            <span className="font-semibold text-slate-800">{listingName}</span>.
            Click inquire on any service or product to request pricing,
            schedules, or customized quotes.
          </p>
        </div>

        <Badge
          variant="muted"
          className="px-3 py-1 rounded-full text-xs font-semibold text-slate-600 bg-slate-100 self-start sm:self-auto shrink-0"
        >
          {items.length}{" "}
          {items.length === 1 ? "Service / Product" : "Services & Products"}
        </Badge>
      </div>

      {/* Controls: Category Dropdown (No Label) & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {categoryOptions.length > 0 ? (
          <div className="w-full sm:w-64">
            <SelectWithLabel
              value={activeCategory}
              onValueChange={setActiveCategory}
              options={categoryOptions}
              placeholder="All Categories"
              triggerClassName="h-10! bg-slate-50 border-slate-200 rounded-xl text-xs font-semibold"
            />
          </div>
        ) : (
          <div />
        )}

        {/* Search Bar */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search services & products..."
            className="pl-8.5 pr-8 h-10 text-xs rounded-xl bg-slate-50 border-slate-200 focus-visible:bg-white focus-visible:border-indigo-600 font-medium w-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Services & Products Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white rounded-2xl overflow-hidden border border-slate-200/90 hover:border-indigo-300 hover:shadow-[0_8px_24px_rgba(79,70,229,0.08)] transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Image Banner */}
                <div className="relative w-full h-44 sm:h-48 bg-slate-100 overflow-hidden flex items-center justify-center">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <Briefcase size={32} className="text-slate-300" />
                  )}
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-5.5 space-y-2.5">
                  {item.category && (
                    <span className="inline-block text-[11px] font-bold text-indigo-600 bg-indigo-50/80 px-2.5 py-0.5 rounded-md border border-indigo-100">
                      {item.category}
                    </span>
                  )}

                  {/* Title */}
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-indigo-700 transition-colors tracking-tight leading-snug">
                    {item.name}
                  </h3>

                  {/* Description */}
                  {item.description && (
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-4">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Bottom Row: Price & Inquire Action */}
              <div className="px-5 pb-5 pt-3 sm:px-5.5 sm:pb-5.5 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Price / Quote
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {formatPrice(item.price)}
                  </span>
                </div>

                <Button
                  type="button"
                  onClick={() => onInquire(item.name)}
                  className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition-transform active:scale-95"
                >
                  <Send size={13} />
                  <span>Enquire Now</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty Search Results State */
        <div className="py-12 px-4 text-center rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <SearchX size={24} />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-800">
              No services or products found
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              We couldn&apos;t find any services or products matching &quot;
              {searchQuery}&quot;
              {activeCategory !== "All" && ` under ${activeCategory}`}.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All");
            }}
            className="text-xs rounded-xl h-8 px-3 cursor-pointer"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
