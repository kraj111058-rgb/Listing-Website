import { normalizeExternalUrl, type ListingWithRelations } from "@/services/listing";
import { ExternalLink, Globe, Mail, Phone } from "lucide-react";
import Link from "next/link";

interface ListingContactCardsProps {
  listing: ListingWithRelations;
}

export function ListingContactCards({ listing }: ListingContactCardsProps) {
  const cleanPhone = listing.phone.replace(/[^0-9+]/g, "");
  const cleanWhatsapp = (listing.whatsapp || "").replace(/[^0-9]/g, "");
  const websiteUrl = normalizeExternalUrl(listing.website);

  const facebookUrl = normalizeExternalUrl(listing.facebook);
  const instagramUrl = normalizeExternalUrl(listing.instagram);
  const twitterUrl = normalizeExternalUrl(listing.twitter);
  const linkedinUrl = normalizeExternalUrl(listing.linkedin);
  const youtubeUrl = normalizeExternalUrl(listing.youtube);

  const hasSocialLinks = Boolean(
    facebookUrl || instagramUrl || twitterUrl || linkedinUrl || youtubeUrl
  );

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-lg text-slate-900 tracking-tight">
          Contact Business
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Call Now */}
        <Link
          href={`tel:${cleanPhone}`}
          className="flex items-center gap-3.5 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 hover:bg-emerald-100/70 hover:border-emerald-300 transition-all group"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            <Phone size={18} />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide block">
              Call Now
            </span>
            <span className="text-sm font-bold text-slate-900 truncate block mt-0.5">
              {listing.phone}
            </span>
          </div>
        </Link>

        {/* Secondary Phone (when provided) */}
        {listing.secondary_phone?.trim() && (
          <Link
            href={`tel:${listing.secondary_phone.replace(/[^0-9+]/g, "")}`}
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 hover:bg-indigo-100/60 hover:border-indigo-300 transition-all group"
          >
            <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Phone size={18} />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-indigo-800 uppercase tracking-wide block">
                Alternate Phone
              </span>
              <span className="text-sm font-bold text-slate-900 truncate block mt-0.5">
                {listing.secondary_phone}
              </span>
            </div>
          </Link>
        )}

        {/* WhatsApp */}
        {cleanWhatsapp && (
          <Link
            href={`https://wa.me/${cleanWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 hover:bg-teal-100/70 hover:border-teal-300 transition-all group"
          >
            <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.391c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5.016-4.375-5.172-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375s.406.016.578.016c.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.156.328-.313.5-.156.172-.328.391-.469.531-.156.156-.328.328-.141.641.188.313.828 1.359 1.766 2.203 1.219 1.078 2.234 1.406 2.547 1.563.313.156.5.125.688-.094.188-.219.797-.922 1.016-1.234.219-.313.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.813-.172 1.516z" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wide block">
                WhatsApp
              </span>
              <span className="text-sm font-bold text-slate-900 truncate block mt-0.5">
                {listing.whatsapp}
              </span>
            </div>
          </Link>
        )}

        {/* Email */}
        {listing.email?.trim() && (
          <Link
            href={`mailto:${listing.email.trim()}`}
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 hover:bg-blue-100/70 hover:border-blue-300 transition-all group"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Mail size={18} />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-blue-800 uppercase tracking-wide block">
                Email
              </span>
              <span className="text-sm font-bold text-slate-900 truncate block mt-0.5">
                {listing.email}
              </span>
            </div>
          </Link>
        )}

        {/* Website */}
        {websiteUrl && (
          <Link
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/90 hover:bg-indigo-50/60 hover:border-indigo-200 transition-all group"
          >
            <div className="w-11 h-11 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:bg-indigo-600 transition-colors">
              <Globe size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wide block">
                Website
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-sm font-bold text-slate-900 truncate block">
                  {websiteUrl.replace(/^https?:\/\//i, "")}
                </span>
                <ExternalLink size={13} className="text-slate-400 shrink-0" />
              </div>
            </div>
          </Link>
        )}
      </div>

      {/* Follow on Social Media */}
      {hasSocialLinks && (
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-sm font-bold text-slate-900 tracking-tight">
            Follow on Social Media
          </span>

          <div className="flex items-center gap-2.5">
            {facebookUrl && (
              <Link
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook"
                className="w-9 h-9 rounded-full bg-[#1877F2] hover:bg-[#0c63d4] flex items-center justify-center shadow-2xs transition-all hover:scale-110"
              >
                <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </Link>
            )}
            {instagramUrl && (
              <Link
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram"
                className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-90 flex items-center justify-center shadow-2xs transition-all hover:scale-110"
              >
                <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </Link>
            )}
            {twitterUrl && (
              <Link
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="X (Twitter)"
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 flex items-center justify-center shadow-2xs transition-all hover:scale-110"
              >
                <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Link>
            )}
            {linkedinUrl && (
              <Link
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="LinkedIn"
                className="w-9 h-9 rounded-full bg-[#0A66C2] hover:bg-[#084e96] flex items-center justify-center shadow-2xs transition-all hover:scale-110"
              >
                <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </Link>
            )}
            {youtubeUrl && (
              <Link
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="YouTube"
                className="w-9 h-9 rounded-full bg-[#FF0000] hover:bg-[#d90000] flex items-center justify-center shadow-2xs transition-all hover:scale-110"
              >
                <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
