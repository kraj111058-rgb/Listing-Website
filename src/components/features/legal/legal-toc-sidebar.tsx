"use client";

import type { MouseEvent } from "react";
import { useEffect, useState } from "react";
import { ListTree } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LegalTocItem {
  id: string;
  title: string;
}

interface LegalTocSidebarProps {
  items: LegalTocItem[];
}

/**
 * Renders a mobile quick-jump grid and a desktop sticky Table of Contents
 * that highlights the active legal section as the user scrolls.
 */
export function LegalTocSidebar({ items }: LegalTocSidebarProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-110px 0px -65% 0px",
        threshold: 0.05,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const handleSectionClick = (
    e: MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
    setActiveId(id);
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <>
      {/* Mobile / Tablet Quick Jump */}
      <div className="lg:hidden bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs mb-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          <ListTree size={15} className="text-indigo-600" />
          <span>On This Page</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleSectionClick(e, item.id)}
              className="text-xs sm:text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/60 px-2.5 py-1.5 rounded-lg transition-colors truncate"
            >
              {item.title}
            </a>
          ))}
        </div>
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[270px] shrink-0">
        <div className="sticky top-28">
          <nav
            aria-label="Table of Contents"
            className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground px-2.5 pb-3 mb-2 border-b border-slate-100">
              <ListTree size={16} className="text-indigo-600" />
              <span>Contents</span>
            </div>

            <ul className="space-y-0.5">
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleSectionClick(e, item.id)}
                      className={cn(
                        "block text-[13px] leading-snug px-2.5 py-1.5 rounded-lg transition-colors",
                        isActive
                          ? "bg-indigo-50 text-indigo-700 font-semibold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium"
                      )}
                    >
                      {item.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}
