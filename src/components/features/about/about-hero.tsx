import { MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import { AppBreadcrumb, Container } from "@/components/common";

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "About Us" },
];

const trustHighlights = [
  { icon: Sparkles, label: "100% Free to List" },
  { icon: ShieldCheck, label: "Verified Profiles" },
  { icon: MapPin, label: "Pan-India Discovery" },
  { icon: Users, label: "Direct Customer Reach" },
];

export function AboutHero() {
  return (
    <section className="relative bg-gradient-to-b from-slate-50 to-white overflow-hidden border-b border-slate-200/80 py-12 sm:py-16 text-center">
      {/* Soft SaaS Radial Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[320px] bg-gradient-to-tr from-indigo-200/40 via-fuchsia-200/30 to-transparent blur-3xl rounded-full pointer-events-none" />

      <Container className="relative z-10">
        <div className="inline-block bg-white px-4 py-1.5 rounded-full border border-slate-200/80 shadow-2xs mb-6">
          <AppBreadcrumb items={breadcrumbItems} />
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-[3.25rem] font-black text-slate-900 tracking-tight mb-5 leading-[1.15]">
          India&apos;s Free{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600">
            Business Listing Platform
          </span>
        </h1>

        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          OneListy helps customers discover and connect with trusted local
          businesses across India — simple, transparent, and built for growth.
        </p>

        {/* Platform Trust Strip */}
        <div className="mt-7 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
          {trustHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-2.5 bg-white/90 backdrop-blur-xs border border-slate-200/80 rounded-xl px-3 py-3 shadow-2xs text-slate-700 text-sm font-semibold"
              >
                <Icon size={20} className="text-primary shrink-0" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
