import { Eye, Handshake, Target } from "lucide-react";
import { Container } from "@/components/common";

const values = [
  {
    icon: Target,
    title: "Our Mission",
    description:
      "To connect every Indian business with its local customers through a powerful, easy-to-use directory platform.",
    iconClass: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: Eye,
    title: "Our Vision",
    description:
      "To become India's most trusted and comprehensive business discovery platform, empowering local commerce.",
    iconClass: "bg-purple-50 text-purple-600",
  },
  {
    icon: Handshake,
    title: "Our Values",
    description:
      "Transparency, trust, and community-first thinking drive every feature and decision we make.",
    iconClass: "bg-emerald-50 text-emerald-600",
  },
];

export function AboutValues() {
  return (
    <section className="py-16 md:py-20 bg-slate-50/70 border-y border-slate-200/80">
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-wider shadow-2xs">
            <span>OUR PRINCIPLES</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            What drives us
          </h2>
          <p className="text-sm sm:text-base text-slate-500">
            Built with clarity, speed, and trust at the core of every local connection.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-7 sm:p-8 flex flex-col items-start text-left border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 space-y-4"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.iconClass}`}
                >
                  <Icon size={22} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
