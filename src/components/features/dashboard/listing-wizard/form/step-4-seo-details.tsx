"use client";

import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  InputWithLabel,
  TextareaWithLabel,
} from "@/components/common";
import type { ListingWizardFormValues } from "@/schemas";
import { useActiveCities } from "@/services/location";

export function Step4SeoDetails() {
  const { control, getValues, setValue } = useFormContext<ListingWizardFormValues>();
  const { data: cities = [] } = useActiveCities();

  // Pure react-hook-form auto-fill: Defaults from Step 1 & 2 if fields are currently empty
  useEffect(() => {
    const currentMetaTitle = getValues("meta_title");
    const businessName = getValues("name");
    const cityId = getValues("city_id");
    const cityName =
      cities.find((c) => c.id === cityId || c.name === cityId)?.name || "";

    if (!currentMetaTitle && businessName) {
      const generatedTitle = cityName ? `${businessName} in ${cityName}` : businessName;
      setValue("meta_title", generatedTitle.slice(0, 100), {
        shouldDirty: true,
      });
    }

    const currentMetaDesc = getValues("meta_description");
    const shortDesc = getValues("short_description");
    if (!currentMetaDesc && shortDesc) {
      setValue("meta_description", shortDesc.slice(0, 200), {
        shouldDirty: true,
      });
    }

    const currentKeywords = getValues("meta_keywords");
    const tags = getValues("tags");
    if (!currentKeywords && tags && tags.length > 0) {
      setValue("meta_keywords", tags.slice(0, 5).join(", "), {
        shouldDirty: true,
      });
    }
  }, [cities, getValues, setValue]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-slate-100 pb-3">
        <h3 className="text-base font-bold text-slate-900">
          SEO Details
        </h3>
      </div>

      {/* Pro Tip Banner */}
      <div className="p-4 rounded-lg bg-indigo-50/90 text-foreground border border-primary flex items-start gap-2 text-xs md:text-sm">
        <div className="text-base leading-none mt-0.5">💡</div>
        <p className="text-indigo-950 font-medium leading-relaxed">
          <span className="font-bold text-indigo-900">Pro Tip:</span> Good SEO details help your listing rank higher on Google and get more organic traffic.
        </p>
      </div>

      <div className="space-y-4">
        {/* Meta Title */}
        <Controller
          name="meta_title"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <InputWithLabel
              id="biz-meta-title"
              label="Meta Title"
              placeholder="e.g. Royal Palace Heritage Hotel & Resort in Jaipur"
              {...field}
              error={error?.message}
            />
          )}
        />

        {/* Meta Description */}
        <Controller
          name="meta_description"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <TextareaWithLabel
              id="biz-meta-desc"
              label="Meta Description"
              rows={4}
              placeholder="e.g. Luxury heritage hotel in Jaipur offering 5-star suites, royal dining, and event spaces."
              {...field}
              error={error?.message}
            />
          )}
        />

        {/* Meta Keywords */}
        <Controller
          name="meta_keywords"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <InputWithLabel
              id="biz-meta-keywords"
              label="Meta Keywords (Max 5)"
              placeholder="e.g. hotel in jaipur, luxury resort, heritage stay"
              description="Separate keywords with commas (e.g. hotel in jaipur, luxury resort, heritage stay, etc.)"
              {...field}
              error={error?.message}
            />
          )}
        />
      </div>
    </div>
  );
}
