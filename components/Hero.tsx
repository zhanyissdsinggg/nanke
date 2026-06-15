import { Crosshair, FileText, Grid3X3, Radio, type LucideIcon } from "lucide-react";

import type { FeaturedMatch, HeroStat } from "@/lib/mockData";
import { FeaturedMatchCard } from "./FeaturedMatchCard";

const iconByLabel: Record<string, LucideIcon> = {
  "Matches Today": Grid3X3,
  "Live Source Status": Radio,
  "High Confidence Picks": Crosshair,
  "Reports Available": FileText,
};

export function Hero({
  stats,
  featuredMatch,
  onOpenReport,
}: {
  stats: HeroStat[];
  featuredMatch: FeaturedMatch;
  onOpenReport: () => void;
}) {
  return (
    <section className="relative bg-[#06111D]">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-no-repeat opacity-[0.99] brightness-[1.03] contrast-[1.08] saturate-[0.96]"
        style={{
          backgroundImage: "url('/assets/backgrounds/hero-stadium-main.png')",
          backgroundPosition: "center 34%",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-no-repeat opacity-[0.5]"
        style={{
          backgroundImage: "url('/assets/backgrounds/hero-stadium-main.png')",
          backgroundPosition: "center bottom",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,17,29,0.94)_0%,rgba(6,17,29,0.74)_25%,rgba(6,17,29,0.46)_48%,rgba(6,17,29,0.24)_66%,rgba(6,17,29,0.48)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_34%,rgba(22,199,132,0.06),transparent_24%),radial-gradient(circle_at_76%_26%,rgba(123,208,255,0.17),transparent_18%),linear-gradient(180deg,rgba(6,17,29,0.18)_0%,rgba(6,17,29,0.02)_32%,rgba(6,17,29,0.24)_100%)]" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[46%] bg-[linear-gradient(90deg,rgba(6,17,29,0.68),rgba(6,17,29,0.2)_66%,rgba(6,17,29,0)_100%)]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[34%] bg-[linear-gradient(270deg,rgba(6,17,29,0.2),rgba(6,17,29,0)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-[linear-gradient(180deg,rgba(6,17,29,0)_0%,rgba(6,17,29,0.12)_24%,rgba(6,17,29,0.42)_60%,rgba(6,17,29,0.84)_100%)]" />
      <div className="pointer-events-none absolute right-[7%] top-[10%] h-[340px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(149,222,255,0.2),rgba(149,222,255,0.06)_34%,transparent_72%)] blur-2xl" />

      <div className="home-page-container relative py-4 pb-5 min-[820px]:py-3 min-[820px]:pb-7">
        <div className="relative grid min-h-[310px] items-center gap-5 min-[820px]:grid-cols-[0.88fr_1.12fr] min-[820px]:gap-7">
          <div className="flex min-h-[232px] flex-col justify-center py-3 text-white min-[820px]:min-h-[310px] min-[820px]:translate-y-1 min-[820px]:py-0">
            <div className="max-w-[480px] space-y-3">
              <h1 className="text-[1.84rem] font-semibold leading-[1.02] tracking-[-0.02em] md:text-[2.16rem] min-[1100px]:text-[2.42rem]">
                <span className="block">Today&apos;s World Cup</span>
                <span className="mt-1 block text-green">Match Intelligence</span>
              </h1>
              <p className="max-w-[340px] text-[12.5px] leading-[1.72] text-white/[0.74] sm:max-w-[410px] min-[1100px]:text-[14.5px]">
                AI-powered predictions, real-time insights and premium analysis for every match.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 border-y border-white/10 py-3 sm:mt-5 sm:grid-cols-[0.98fr_0.92fr_1.1fr_0.96fr] sm:py-3.5">
              {stats.map((stat, index) => {
                const Icon = iconByLabel[stat.label] ?? Grid3X3;
                const accentClass =
                  stat.accent === "gold"
                    ? "text-gold"
                    : stat.accent === "teal"
                      ? "text-teal"
                      : "text-green";

                return (
                  <div
                    key={stat.label}
                    className={`metric-card flex min-w-0 flex-col py-1 pr-3 even:pr-0 sm:w-auto sm:max-w-none sm:py-0 ${
                      index === 2 ? "sm:pl-2.5 min-[1100px]:pl-3" : ""
                    }`}
                  >
                    <div className={`mb-1.5 flex items-center gap-3 ${accentClass}`}>
                      <Icon className="h-[15px] w-[15px] sm:h-[18px] sm:w-[18px]" />
                    </div>
                    <div className="text-[1.42rem] font-semibold leading-none sm:text-[1.56rem] min-[1100px]:text-[1.7rem]">
                      {stat.value}
                    </div>
                    <div
                      className={`mt-1 text-[8.5px] uppercase leading-[1.28] tracking-[0.08em] text-white/60 sm:mt-1.5 sm:text-[9.4px] min-[1100px]:text-[10.2px] ${
                        index === 2 ? "max-w-[126px]" : "max-w-[106px]"
                      }`}
                    >
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-2.5 text-[11px] text-white/[0.62] sm:mt-5 sm:text-[11.5px]">
              <span className="h-2.5 w-2.5 rounded-full bg-green shadow-[0_0_0_4px_rgba(22,199,132,0.12)]" />
              Model updated 2 min ago
            </div>
          </div>

          <div className="flex min-h-[250px] min-w-0 items-center justify-end min-[820px]:min-h-[310px]">
            <FeaturedMatchCard match={featuredMatch} onOpenReport={onOpenReport} />
          </div>
        </div>
      </div>
    </section>
  );
}
