import type { ListingWithRelations } from "@/services/listing";
import { MapPin, Navigation } from "lucide-react";
import Link from "next/link";

interface ListingLocationMapProps {
  listing: ListingWithRelations;
}

export function ListingLocationMap({ listing }: ListingLocationMapProps) {
  const fullAddress = [
    listing.address,
    listing.city?.name,
    listing.state?.name,
    listing.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const hasCoords = listing.latitude != null && listing.longitude != null;
  const queryValue = hasCoords
    ? `${listing.latitude},${listing.longitude}`
    : encodeURIComponent(fullAddress);

  const mapSrc = `https://maps.google.com/maps?q=${queryValue}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${listing.latitude},${listing.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

  if (!fullAddress && !hasCoords) return null;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-xl sm:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
          <MapPin size={22} className="text-indigo-600" />
          <span>Location</span>
        </h2>
      </div>

      {fullAddress && (
        <p className="text-sm sm:text-[15px] text-slate-600 font-medium">
          {fullAddress}
        </p>
      )}

      {/* Map Embed Frame */}
      <div className="relative w-full h-72 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
        <iframe
          title={`Location of ${listing.name}`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={mapSrc}
          className="w-full h-full"
        />

        {/* Direction badge overlay */}
        <div className="absolute top-3 right-3 z-10">
          <Link
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-xs text-xs font-bold text-slate-800 shadow-md hover:bg-white hover:text-indigo-600 transition-colors border border-slate-200/80"
          >
            <Navigation size={13} className="text-indigo-600" />
            <span>Get Directions</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
