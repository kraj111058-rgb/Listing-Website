"use client";

import { Clock, Crown, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ListingCardBadgesProps {
  isVerified: boolean;
  isFeatured: boolean;
  isFeaturedPro: boolean;
  isNew: boolean;
}

export function ListingCardBadges({
  isVerified,
  isFeatured,
  isFeaturedPro,
  isNew,
}: ListingCardBadgesProps) {
  return (
    <div className="absolute top-3 inset-x-3 z-10 flex items-start justify-between gap-1.5 pointer-events-none">
      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
        {isVerified && (
          <Badge
            variant="emerald"
            className="bg-emerald-500 hover:bg-emerald-500 text-white border-0 text-xs font-bold flex items-center gap-1 shadow-sm rounded-full px-2.5 py-1"
          >
            <ShieldCheck size={14} className="size-3.75!" />
            <span>Verified</span>
          </Badge>
        )}
        {isFeatured && (
          <Badge
            className={
              isFeaturedPro
                ? "bg-purple-600 hover:bg-purple-600 text-white border-0 text-xs font-bold flex items-center gap-1 shadow-sm rounded-full px-2.5 py-1"
                : "bg-amber-400 hover:bg-amber-400 text-slate-950 border-0 text-xs font-bold flex items-center gap-1 shadow-sm rounded-full px-2.5 py-1"
            }
          >
            <Crown size={14} className={`${isFeaturedPro ? 'fill-white text-white' : 'fill-slate-950 text-slate-950'} `} />
            <span>{isFeaturedPro ? "Featured Pro" : "Featured"}</span>
          </Badge>
        )}
      </div>

      {isNew && (
        <Badge
          variant="outline"
          className="bg-white/95 backdrop-blur-xs text-xs font-bold text-slate-800 shadow-xs flex items-center gap-1 rounded-full px-2.5 py-1 border-slate-200 shrink-0"
        >
          <Clock size={12} className="text-indigo-600" />
          <span>New</span>
        </Badge>
      )}
    </div>
  );
}
