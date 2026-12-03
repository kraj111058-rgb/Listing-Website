import type { ListingWithRelations } from "@/services/listing";

interface ListingQuickInfoProps {
  listing: ListingWithRelations;
}

export function ListingQuickInfo({ listing }: ListingQuickInfoProps) {
  const items = [
    listing.established?.trim()
      ? { label: "Established", value: listing.established.trim() }
      : null,
    listing.employees?.trim()
      ? { label: "Employees", value: listing.employees.trim() }
      : null,
    listing.gstin?.trim()
      ? { label: "GSTIN", value: listing.gstin.trim() }
      : null,
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  if (items.length === 0) {
    return null;
  }

  const gridColsClass =
    items.length === 1
      ? "grid-cols-1"
      : items.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-3";

  return (
    <div
      className={`bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] grid ${gridColsClass} gap-6 sm:divide-x divide-slate-100`}
    >
      {items.map((item) => (
        <div key={item.label} className="sm:pl-6 first:sm:pl-0 space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            {item.label}
          </span>
          <span className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight block break-words">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
