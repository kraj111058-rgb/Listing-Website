"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListingApprovalStatus } from "@/enums";
import { cn } from "@/lib/utils";
import {
  isListingFeatured,
  isListingNew,
  type ListingWithRelations,
} from "@/services/listing";
import {
  ArrowRight,
  Clock,
  Crown,
  Eye,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface ListingCardProps {
  item: ListingWithRelations;
  className?: string;
}

export function ListingCard({ item, className }: ListingCardProps) {
  const isVerified = item.approval_status === ListingApprovalStatus.APPROVED;
  const isFeatured = isListingFeatured(item.plan_tier);
  const isNew = isListingNew(item.created_at);
  const ratingValue = Number(item.rating ?? 0);
  const reviewsCount = Number(item.reviews_count ?? 0);
  const viewsCount = Number(item.views ?? 0);
  const locationText = [item.address, item.city?.name].filter(Boolean).join(", ");
  const tags = item.tags ?? [];
  const canFitTwoTags =
    tags.length >= 2 && tags[0].length + tags[1].length <= 28;
  const shownTags = canFitTwoTags ? tags.slice(0, 2) : tags.slice(0, 1);
  const remainingTagsCount = Math.max(0, tags.length - shownTags.length);

  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-slate-200 shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group",
        className
      )}
    >
      <div className="min-w-0">
        {/* Image */}
        <div className="h-56 relative overflow-hidden bg-slate-100 shrink-0">
          {item.logo && (
            <Image
              src={item.logo}
              alt={item.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          )}
          <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
            {isVerified && (
              <Badge
                variant="emerald"
                className="bg-emerald-500 hover:bg-emerald-500 text-white border-0 text-xs font-bold flex items-center gap-1 shadow-sm rounded-full px-2.5 py-1"
              >
                <ShieldCheck size={14} /> <span>Verified</span>
              </Badge>
            )}
            {isFeatured && (
              <Badge className="bg-amber-400 hover:bg-amber-400 text-slate-950 border-0 text-xs font-bold flex items-center gap-1 shadow-sm rounded-full px-2.5 py-1">
                <Crown size={14} className="fill-slate-950 text-slate-950" />{" "}
                <span>Featured</span>
              </Badge>
            )}
          </div>
          {isNew && (
            <div className="absolute top-3 right-3 z-10">
              <Badge
                variant="outline"
                className="bg-white/95 backdrop-blur-xs text-xs font-bold text-slate-800 shadow-xs flex items-center gap-1 rounded-full px-2.5 py-1 border-slate-200"
              >
                <Clock size={12} className="text-indigo-600" />
                <span>New</span>
              </Badge>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-3 min-w-0">
          <div className="min-w-0">
            {/* Row 1: Full Category Badge */}
            <div className="mb-2">
              <Badge
                variant="indigo"
                className="font-bold px-2.5 py-0.5 rounded-full text-xs max-w-full truncate"
                title={item.category?.name || "Business"}
              >
                {item.category?.name || "Business"}
              </Badge>
            </div>


            {/* Title (2 lines) */}
            <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 sm:min-h-[3.25rem] leading-snug">
              <Link href={`/listings/${item.slug}`}>{item.name}</Link>
            </h3>
           
            {/* Rating on Left, Views on Right */}
            <div className="flex items-center mt-0.75 min-w-0">
              <div className="flex items-center gap-1 text-amber-500 font-bold text-xs sm:text-sm">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                <span className="font-black text-slate-900">
                  {ratingValue.toFixed(1)}
                </span>
                <span className="text-slate-400 font-normal">
                  ({reviewsCount})
                </span>
              </div>

              <span className="text-slate-300 text-sm pl-2.5 pr-1.5 ">•</span>

              <div
                className="flex items-center gap-1.5 font-medium text-slate-500 text-xs shrink-0 whitespace-nowrap"
              >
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
        </div>
      </div>

      {/* Bottom Tags & View Details */}
      <div className="p-5 pt-3 border-t border-slate-100 flex flex-col gap-3 min-w-0">
        {shownTags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden min-w-0">
            {shownTags.map((t) => (
              <Badge
                key={t}
                variant="secondary"
                title={t}
                className="text-[11px] font-semibold text-slate-600 bg-slate-100 border-0 rounded-md px-2 py-0.5 hover:bg-slate-200/70 whitespace-nowrap"
              >
                #{t}
              </Badge>
            ))}
            {remainingTagsCount > 0 && (
              <Badge
                variant="secondary"
                title={tags
                  .slice(shownTags.length)
                  .map((t) => `#${t}`)
                  .join(", ")}
                className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 border-0 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0"
              >
                +{remainingTagsCount}
              </Badge>
            )}
          </div>
        )}

        <Link href={`/listings/${item.slug}`} className="w-full block">
          <Button
            type="button"
            className="w-full h-8.5 rounded-[10px] bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all group/btn cursor-pointer"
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
  );
}
