import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/common";

export function AboutCta() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50/70 py-16 md:py-20 text-center border-t border-slate-200/80">
      {/* Soft ambient SaaS glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[260px] bg-gradient-to-r from-indigo-200/35 via-purple-200/25 to-fuchsia-200/30 blur-3xl rounded-full pointer-events-none" />

      <Container className="relative z-10 space-y-6">
        <div className="space-y-3 max-w-xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Ready to list your business?
          </h2>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-medium">
            Create your business profile in minutes and reach customers
            searching in your city. It&apos;s free to get started.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
          <Link
            href="/dashboard/create-listing"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-8 py-2.75 rounded-[10px] shadow-md hover:-translate-y-0.5 transition-all w-full sm:w-auto"
          >
            <span>Get Listed Free</span>
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/listings"
            className="inline-flex items-center justify-center bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold px-8 py-2.75 rounded-[10px] shadow-2xs hover:-translate-y-0.5 transition-all w-full sm:w-auto"
          >
            <span>Browse Listings</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
