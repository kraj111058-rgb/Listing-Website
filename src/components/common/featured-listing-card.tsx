"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListingApprovalStatus, ListingPlanTier } from "@/enums";
import { cn } from "@/lib/utils";
import {
  isListingFeatured,
  isListingNew,
  type ListingWithRelations,
} from "@/services/listing";
import { ArrowRight, Eye, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ListingCardBadges } from "./listing-card-badges";

export interface FeaturedListingCardProps {
  item: ListingWithRelations;
  className?: string;
}

/**
 * Picks up to maxCount tags that fit comfortably on one line with a +N indicator.
 */
function pickSingleLineTags(
  tags: string[],
  maxChars: number,
  maxCount: number
): { visible: string[]; remaining: number } {
  const visible: string[] = [];
  let usedChars = 0;

  for (const rawTag of tags) {
    const tag = rawTag.trim();
    if (!tag) continue;
    const cost = tag.length + 5;
    if (visible.length === 0 || (visible.length < maxCount && usedChars + cost <= maxChars)) {
      visible.push(tag);
      usedChars += cost;
    } else {
      break;
    }
  }

  return {
    visible,
    remaining: Math.max(0, tags.length - visible.length),
  };
}

export function FeaturedListingCard({
  item,
  className,
}: FeaturedListingCardProps) {
  const isVerified = item.approval_status === ListingApprovalStatus.APPROVED;
  const isFeatured = isListingFeatured(item.plan_tier);
  const isFeaturedPro = item.plan_tier === ListingPlanTier.FEATURED_PRO;
  const isNew = isListingNew(item.created_at);
  const ratingValue = Number(item.rating ?? 0);
  const reviewsCount = Number(item.reviews_count ?? 0);
  const viewsCount = Number(item.views ?? 0);
  const locationText = [item.address, item.city?.name].filter(Boolean).join(", ");
  const tags = (item.tags ?? []).map((t) => t.trim()).filter(Boolean);

  // Below lg uses ListingCard single-row 1-2 tags; lg+ horizontal card fits 2-3 tags on one line alongside CTA
  const { visible: compactTags, remaining: compactRemaining } =
    pickSingleLineTags(tags, 34, 2);
  const { visible: desktopTags, remaining: desktopRemaining } =
    pickSingleLineTags(tags, 46, 3);

  const imageAlt = [item.name, item.category?.name, item.city?.name]
    .filter(Boolean)
    .join(" – ");

  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-slate-200 shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between lg:flex-row group",
        className
      )}
    >
      {/* Image (vertical h-56 below lg matching ListingCard; horizontal lg:w-72 at lg+) */}
      <div className="h-56 lg:w-72 lg:h-auto lg:min-h-[200px] relative overflow-hidden bg-slate-100 shrink-0">
        {item.logo && (
          <Image
            src={item.logo}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 288px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <ListingCardBadges
          isVerified={isVerified}
          isFeatured={isFeatured}
          isFeaturedPro={isFeaturedPro}
          isNew={isNew}
        />
      </div>

      {/* Info */}
      <div className="p-5 lg:p-6 flex-1 flex flex-col justify-between space-y-3 min-w-0">
        <div className="min-w-0">
          {/* Row 1: Category Badge (at lg+, inline with Views & Rating) */}
          <div className="mb-2 lg:flex lg:items-center lg:justify-between lg:gap-2 lg:flex-wrap">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <Badge
                variant="indigo"
                className="font-bold px-2.5 py-0.5 rounded-full text-xs max-w-full truncate"
                title={item.category?.name || "Business"}
              >
                {item.category?.name || "Business"}
              </Badge>
              <Badge
                variant="muted"
                className="hidden lg:inline-flex gap-1 font-medium text-slate-500 border border-slate-100 rounded-md py-0.5 text-[11px]"
              >
                <Eye size={12} className="text-slate-400" />
                <span>
                  {viewsCount.toLocaleString()}{" "}
                  {viewsCount === 1 ? "view" : "views"}
                </span>
              </Badge>
            </div>

            <div className="hidden lg:flex items-center gap-1 text-amber-500 font-black text-sm">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span>{ratingValue.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({reviewsCount})</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 sm:min-h-[3.25rem] lg:min-h-0 leading-snug">
            <Link href={`/listings/${item.slug}`}>{item.name}</Link>
          </h3>

          {/* Below lg Rating • Views row matching ListingCard */}
          <div className="flex lg:hidden items-center mt-0.75 min-w-0">
            <div className="flex items-center gap-1 text-amber-500 font-bold text-xs sm:text-sm">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span className="font-black text-slate-900">
                {ratingValue.toFixed(1)}
              </span>
              <span className="text-slate-400 font-normal">({reviewsCount})</span>
            </div>

            <span className="text-slate-300 text-sm pl-2.5 pr-1.5">•</span>

            <div className="flex items-center gap-1.5 font-medium text-slate-500 text-xs shrink-0 whitespace-nowrap">
              <Eye size={14} className="text-slate-400 shrink-0" />
              <span>
                {viewsCount.toLocaleString()}{" "}
                {viewsCount === 1 ? "view" : "views"}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-slate-500 text-xs sm:text-sm line-clamp-2 mt-1.5 leading-relaxed">
            {item.short_description}
          </p>

          {/* Address */}
          {locationText && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-2 min-w-0">
              <MapPin size={14} className="text-primary shrink-0" />
              <span className="line-clamp-1">{locationText}</span>
            </div>
          )}
        </div>

        {/* Bottom Tags & View Details (single row at lg+) */}
        <div className="pt-3 border-t border-slate-100 flex flex-col gap-3 lg:flex-row lg:flex-nowrap lg:items-center lg:justify-between min-w-0">
          {/* Below lg tags matching ListingCard */}
          {compactTags.length > 0 && (
            <div className="flex lg:hidden items-center gap-1.5 flex-nowrap overflow-hidden min-w-0">
              {compactTags.map((t, idx) => (
                <Badge
                  key={`${t}-${idx}`}
                  variant="secondary"
                  title={t}
                  className="text-[11px] font-semibold text-slate-600 bg-slate-100 border-0 rounded-md px-2 py-0.5 hover:bg-slate-200/70 whitespace-nowrap max-w-[150px] truncate"
                >
                  #{t}
                </Badge>
              ))}
              {compactRemaining > 0 && (
                <Badge
                  variant="secondary"
                  title={tags
                    .slice(compactTags.length)
                    .map((t) => `#${t}`)
                    .join(", ")}
                  className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 border-0 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0"
                >
                  +{compactRemaining}
                </Badge>
              )}
            </div>
          )}

          {/* Desktop lg+ single-line tags */}
          {desktopTags.length > 0 && (
            <div className="hidden lg:flex items-center gap-1.5 flex-nowrap overflow-hidden min-w-0 flex-1">
              {desktopTags.map((t, idx) => (
                <Badge
                  key={`${t}-${idx}`}
                  variant="secondary"
                  title={t}
                  className="text-[11px] font-semibold text-slate-600 bg-slate-100 border-0 rounded-md px-2 py-0.5 hover:bg-slate-200/70 whitespace-nowrap max-w-[160px] truncate"
                >
                  #{t}
                </Badge>
              ))}
              {desktopRemaining > 0 && (
                <Badge
                  variant="secondary"
                  title={tags
                    .slice(desktopTags.length)
                    .map((t) => `#${t}`)
                    .join(", ")}
                  className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 border-0 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0"
                >
                  +{desktopRemaining}
                </Badge>
              )}
            </div>
          )}

          <Link
            href={`/listings/${item.slug}`}
            className="w-full lg:w-auto lg:ml-auto block shrink-0"
          >
            <Button
              type="button"
              className="w-full lg:w-auto h-8.5 px-4 rounded-[10px] bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer group/btn whitespace-nowrap"
            >
              <span>View Details</span>
              <ArrowRight
                size={14}
                className="group-hover/btn:translate-x-0.5 transition-transform"
              />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function FeaturedListingCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col lg:flex-row animate-pulse">
      <div className="h-56 lg:w-72 lg:h-auto lg:min-h-[200px] bg-slate-200/70 shrink-0" />
      <div className="p-5 lg:p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-5 w-24 bg-slate-200/70 rounded-full" />
              <div className="hidden lg:block h-5 w-16 bg-slate-200/60 rounded-md" />
            </div>
            <div className="hidden lg:block h-4 w-14 bg-slate-200/60 rounded" />
          </div>
          <div className="h-5 w-2/3 bg-slate-200/70 rounded" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-full bg-slate-200/60 rounded" />
            <div className="h-3.5 w-4/5 bg-slate-200/60 rounded" />
          </div>
          <div className="h-3.5 w-1/2 bg-slate-200/60 rounded" />
        </div>
        <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex gap-1.5">
            <div className="h-5 w-16 bg-slate-200/60 rounded-md" />
            <div className="h-5 w-16 bg-slate-200/60 rounded-md" />
          </div>
          <div className="h-8.5 w-full lg:w-28 bg-slate-200/70 rounded-[10px]" />
        </div>
      </div>
    </div>
  );
}
