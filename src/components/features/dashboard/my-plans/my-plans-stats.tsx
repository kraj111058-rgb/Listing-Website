"use client";

import type { MyListingStatsResponse } from "@/services";
import { Building2, Clock, Crown } from "lucide-react";

interface MyPlansStatsProps {
  stats?: MyListingStatsResponse;
  isLoading?: boolean;
}

export function MyPlansStats({ stats, isLoading = false }: MyPlansStatsProps) {
  const totalPlans = stats?.totalListings ?? 0;
  const activeFeaturedCount = stats?.featuredActiveCount ?? 0;
  const freeTierCount = stats?.freeTierCount ?? 0;
  const expiredOrExpiringCount = stats?.expiredOrExpiringCount ?? 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Stat 1: Total Plans */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-border shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-semibold text-foreground">
            Total Plans
          </span>
          <div className="size-8.5 sm:size-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Building2 className="size-4 sm:size-4.5" />
          </div>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-14 bg-slate-200/70 animate-pulse rounded-md" />
          ) : (
            <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              {totalPlans}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            All plans assigned across listings
          </p>
        </div>
      </div>

      {/* Stat 2: Active Featured Listings */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-border shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-semibold text-foreground">
            Featured Active
          </span>
          <div className="size-8.5 sm:size-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Crown className="size-4 sm:size-4.5" />
          </div>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-14 bg-slate-200/70 animate-pulse rounded-md" />
          ) : (
            <div className="text-2xl sm:text-3xl font-bold text-amber-600 tracking-tight">
              {activeFeaturedCount}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Active Featured & Featured Pro tiers
          </p>
        </div>
      </div>

      {/* Stat 3: Free Tier Listings */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-border shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-semibold text-foreground">
            Free Tier
          </span>
          <div className="size-8.5 sm:size-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <Building2 className="size-4 sm:size-4.5" />
          </div>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-14 bg-slate-200/70 animate-pulse rounded-md" />
          ) : (
            <div className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              {freeTierCount}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Standard directory listings on Free plan
          </p>
        </div>
      </div>

      {/* Stat 4: Expired / Expiring Soon */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-border shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-semibold text-foreground">
            Expired / Expiring
          </span>
          <div className="size-8.5 sm:size-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Clock className="size-4 sm:size-4.5" />
          </div>
        </div>
        <div className="mt-3">
          {isLoading ? (
            <div className="h-8 w-14 bg-slate-200/70 animate-pulse rounded-md" />
          ) : (
            <div className="text-2xl sm:text-3xl font-bold text-rose-600 tracking-tight">
              {expiredOrExpiringCount}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            Renew to keep priority search benefits
          </p>
        </div>
      </div>
    </div>
  );
}
