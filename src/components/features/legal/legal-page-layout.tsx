import type { ReactNode } from "react";
import { Calendar, FileText, ShieldCheck } from "lucide-react";
import { AppBreadcrumb, Container } from "@/components/common";
import { LegalTocSidebar, type LegalTocItem } from "./legal-toc-sidebar";

interface LegalPageLayoutProps {
  currentPath: "/privacy" | "/terms";
  badgeLabel: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  tocItems: LegalTocItem[];
  children: ReactNode;
}

/**
 * Shared light-header + sticky-TOC two-column layout for Privacy Policy and Terms of Service.
 */
export function LegalPageLayout({
  currentPath,
  badgeLabel,
  title,
  subtitle,
  lastUpdated,
  tocItems,
  children,
}: LegalPageLayoutProps) {
  const isPrivacy = currentPath === "/privacy";

  return (
    <div className="w-full min-h-screen bg-slate-50/60">
      {/* Clean Minimal White Header */}
      <section className="bg-white border-b border-slate-200/80 py-10 md:py-12">
        <Container className="max-w-6xl space-y-5">
          <AppBreadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: badgeLabel },
            ]}
          />

          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1 rounded-full text-sm font-bold">
                {isPrivacy ? <ShieldCheck size={16} /> : <FileText size={16} />}
                <span>{badgeLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-sm font-semibold">
                <Calendar size={15} />
                <span>Last Updated: {lastUpdated}</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {title}
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {subtitle}
            </p>
          </div>
        </Container>
      </section>

      {/* Main 2-Column Content */}
      <section className="py-10 md:py-14">
        <Container className="max-w-6xl">
          <div className="flex flex-col lg:flex-row gap-8">
            <LegalTocSidebar items={tocItems} />

            <div className="flex-1 min-w-0 space-y-5">{children}</div>
          </div>
        </Container>
      </section>
    </div>
  );
}

interface LegalSectionCardProps {
  id: string;
  number: string;
  title: string;
  children: ReactNode;
}

/**
 * Clean numbered card wrapper for an individual Privacy Policy or Terms section.
 */
export function LegalSectionCard({
  id,
  number,
  title,
  children,
}: LegalSectionCardProps) {
  return (
    <section
      id={id}
      className="scroll-mt-28 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4 text-slate-600 text-sm sm:text-[15px] leading-relaxed"
    >
      <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-300 text-indigo-700 font-bold text-xs shrink-0">
          {number}
        </span>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
      </div>

      <div className="space-y-3.5">{children}</div>
    </section>
  );
}
