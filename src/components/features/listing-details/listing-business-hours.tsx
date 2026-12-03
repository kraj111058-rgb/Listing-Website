"use client";

import { Badge } from "@/components/ui/badge";
import {
  DAYS_OF_WEEK,
  formatTime12h,
  type ListingWithRelations,
} from "@/services/listing";
import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface ListingBusinessHoursProps {
  listing: ListingWithRelations;
}

export function ListingBusinessHours({ listing }: ListingBusinessHoursProps) {
  const [currentDayName, setCurrentDayName] = useState<string>("");

  useEffect(() => {
    setCurrentDayName(
      new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date())
    );
  }, []);

  const is24x7 = Boolean(listing.is_24x7);
  const openTimeFormatted = formatTime12h(listing.open_time);
  const closeTimeFormatted = formatTime12h(listing.close_time);
  const hasTimeWindow = Boolean(openTimeFormatted && closeTimeFormatted);
  const closedDaySet = new Set((listing.closed_days || []).map((d) => d.toLowerCase()));

  if (!is24x7 && !hasTimeWindow && closedDaySet.size === 0) {
    return null;
  }

  const timeRangeText = hasTimeWindow
    ? `${openTimeFormatted} - ${closeTimeFormatted}`
    : "Open";

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-xl sm:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
          <Clock size={22} className="text-indigo-600" />
          <span>Business Hours</span>
        </h2>

        {is24x7 && (
          <Badge variant="emerald" className="font-bold px-3 py-1 rounded-full">
            Open 24/7
          </Badge>
        )}
      </div>

      <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/70 overflow-hidden">
        {DAYS_OF_WEEK.map((day) => {
          const isToday =
            Boolean(currentDayName) &&
            day.toLowerCase() === currentDayName.toLowerCase();
          const isClosed = !is24x7 && closedDaySet.has(day.toLowerCase());

          return (
            <div
              key={day}
              className={`flex items-center justify-between px-4 sm:px-5 py-3.5 text-sm transition-colors ${
                isToday
                  ? "bg-indigo-50/60 font-semibold"
                  : "bg-white hover:bg-slate-50/60"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={
                    isToday
                      ? "text-indigo-900 font-bold"
                      : "text-slate-700 font-medium"
                  }
                >
                  {day}
                </span>
                {isToday && (
                  <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                    Today
                  </span>
                )}
              </div>

              {isClosed ? (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
                  CLOSED
                </span>
              ) : (
                <span className="text-slate-800 font-medium">
                  {is24x7 ? "Open 24 Hours" : timeRangeText}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
