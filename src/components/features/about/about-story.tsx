import Link from "next/link";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Stethoscope,
  Store,
} from "lucide-react";
import { Container } from "@/components/common";

const storyCategories = [
  {
    icon: Building2,
    title: "SMEs & Startups",
    subtitle: "Growing companies, IT firms, agencies, and trusted B2B service providers.",
    iconClass: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
  },
  {
    icon: Store,
    title: "Local Shops",
    subtitle: "Neighborhood retail stores, cafes, boutiques, and daily essential shops.",
    iconClass: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
  },
  {
    icon: Stethoscope,
    title: "Healthcare",
    subtitle: "Trusted clinics, pharmacies, diagnostic centers, and medical specialists.",
    iconClass: "bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white",
  },
  {
    icon: GraduationCap,
    title: "Education",
    subtitle: "Coaching centers, schools, colleges, and skill-building training institutes.",
    iconClass: "bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white",
  },
];

export function AboutStory() {
  return (
    <section className="py-20 md:py-24 bg-white">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-wider shadow-2xs">
              <span>OUR STORY</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Started with a simple idea
            </h2>

            <div className="space-y-4 text-muted-foreground text-base leading-relaxed">
              <p>
                OneListy was born from a simple frustration — finding a trustworthy
                local business in India was harder than it should be. Yellow pages were
                outdated. Google results were cluttered. Local word-of-mouth wasn&apos;t enough.
              </p>

              <p>
                We built a platform where any business — a chai stall in Varanasi, a tech
                startup in Bangalore, a boutique in Jaipur — could list themselves and be
                discovered by customers who actually need them.
              </p>

              <p>
                Today, we&apos;re building a reliable business directory
                designed to serve businesses across all 28 states and 8 union
                territories in India.
              </p>
            </div>

            <div className="pt-2">
              <Link
                href="/listings"
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-7 py-2.5 rounded-[10px] inline-flex items-center gap-2 transition-all shadow-md hover:-translate-y-0.5"
              >
                <span>Explore Listings</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Right Graphic 2x2 Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {storyCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.title}
                  className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col items-start gap-3.5 shadow-2xs hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 transition-all group"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${cat.iconClass}`}
                  >
                    <Icon size={22} />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-base font-bold text-slate-900">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
