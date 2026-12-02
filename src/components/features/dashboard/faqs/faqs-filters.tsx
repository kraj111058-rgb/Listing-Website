"use client";

import { useMemo } from "react";
import { Search } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { SelectWithLabel } from "@/components/common";
import { cn } from "@/lib/utils";
import type { ListingWithRelations } from "@/services/listing";

export interface FaqStatusTabItem {
  id: string;
  label: string;
}

interface FaqsFiltersProps {
  tabs: FaqStatusTabItem[];
  activeFilter: string;
  onFilterChange: (id: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  listings: ListingWithRelations[];
  selectedListingId: string;
  onListingChange: (id: string) => void;
}

export function FaqsFilters({
  tabs,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  listings,
  selectedListingId,
  onListingChange,
}: FaqsFiltersProps) {
  const listingOptions = useMemo(() => {
    const opts = [
      { value: "All", label: "All Business Listings" },
      ...listings.map((l) => ({ value: l.id, label: l.name })),
    ];

    if (
      selectedListingId !== "All" &&
      !opts.some((o) => o.value === selectedListingId)
    ) {
      opts.push({
        value: selectedListingId,
        label: "Selected Listing",
      });
    }

    return opts;
  }, [listings, selectedListingId]);

  return (
    <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3 sm:space-y-4">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4">
        {/* Status Tabs */}
        <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
          <Tabs
            value={activeFilter}
            onValueChange={(val) => onFilterChange(val as string)}
            className="w-full sm:w-auto"
          >
            <TabsList className="h-10 p-1 bg-slate-50/90 rounded-xl inline-flex items-center gap-1 border border-slate-200/70 whitespace-nowrap">
              {tabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all shrink-0 select-none",
                      isActive
                        ? "bg-white text-indigo-600 shadow-xs border border-slate-200/70 font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    )}
                  >
                    <span>{tab.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>

        {/* Search input & Listing Dropdown filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full xl:w-auto">
          {/* Listing Filter Dropdown */}
          <div className="w-full sm:w-56 shrink-0">
            <SelectWithLabel
              options={listingOptions}
              value={selectedListingId}
              onValueChange={onListingChange}
              placeholder="Filter by Listing"
              triggerClassName="h-10 text-xs font-semibold rounded-xl bg-slate-50/70 border-slate-200 hover:bg-slate-100/60"
            />
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search by question or answer..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9.5 h-10 text-xs rounded-xl border-slate-200/90 bg-slate-50/60 focus-visible:ring-indigo-600/30 focus-visible:bg-white placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
