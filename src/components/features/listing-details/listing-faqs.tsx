"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { usePublicListingFaqs } from "@/services/faq";
import type { ListingWithRelations } from "@/services/listing";
import { HelpCircle } from "lucide-react";

interface ListingFAQsProps {
  listing: ListingWithRelations;
}

export function ListingFAQs({ listing }: ListingFAQsProps) {
  const { data: dbFaqs = [], isLoading } = usePublicListingFaqs(listing.id);

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-4">
        <div className="h-7 w-64 bg-slate-200/70 animate-pulse rounded-lg" />
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-14 rounded-2xl bg-slate-100 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (dbFaqs.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-5">
      <h2 className="font-bold text-xl sm:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
        <HelpCircle size={22} className="text-indigo-600" />
        <span>Frequently Asked Questions</span>
      </h2>

      <Accordion defaultValue={["item-0"]} className="space-y-3.5">
        {dbFaqs.map((faq, i) => (
          <AccordionItem
            key={faq.id || i}
            value={`item-${i}`}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/40 hover:bg-slate-50/70 shadow-xs overflow-hidden border-b-0 transition-colors"
          >
            <AccordionTrigger className="px-5 py-4 font-bold text-slate-900 text-sm sm:text-[0.95rem] hover:no-underline hover:text-indigo-600 transition-colors">
              {faq.question}
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 text-slate-600 text-xs sm:text-sm leading-relaxed font-normal border-t border-slate-100 pt-3">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
