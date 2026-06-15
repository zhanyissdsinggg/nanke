import { ShieldCheck } from "lucide-react";

import type { FeaturedMatch } from "@/lib/mockData";
import { MobileFeaturedMatchCard } from "./MobileFeaturedMatchCard";

export function MobileHero({ featuredMatch }: { featuredMatch: FeaturedMatch }) {
  return (
    <section className="relative overflow-hidden px-5 pb-5 pt-6">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-75"
        style={{ backgroundImage: "url('/assets/backgrounds/hero-stadium-main.png')" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,11,18,0.34),rgba(2,11,18,0.72)_46%,#020b12_100%)]" />
      <div className="relative">
        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-green">Today&apos;s</div>
        <h2 className="mt-3 max-w-[230px] text-[25px] font-semibold uppercase leading-[1.16] tracking-[0] text-white">
          World Cup Match Intelligence
        </h2>
        <p className="mt-4 max-w-[245px] text-[12px] leading-[1.55] text-white/78">
          AI-powered predictions, real-time insights and premium analysis.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 text-[10px] text-white/70">
          <ShieldCheck className="h-3.5 w-3.5 text-gold" />
          Model updated 2 min ago
        </div>

        <div className="mt-4">
          <MobileFeaturedMatchCard match={featuredMatch} />
        </div>
      </div>
    </section>
  );
}
