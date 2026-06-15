import Image from "next/image";

import { MissionMetricGrid } from "./MissionMetricGrid";

export function MobileMissionCard() {
  return (
    <section className="overflow-hidden rounded-[16px] border border-white/[0.10] bg-[#071522]/92 shadow-[0_18px_40px_rgba(0,0,0,0.26)]">
      <div className="relative p-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-green/28 bg-green/10 text-green">
            <span className="h-5 w-5 rounded-full bg-current" />
          </span>
          <div>
            <h2 className="text-[20px] font-black leading-tight text-white">Our Mission</h2>
            <p className="mt-2 text-[12px] leading-[1.55] text-white/68">
              To make world-class football intelligence accessible to everyone through technology, transparency, and trust.
            </p>
          </div>
        </div>
        <div className="mt-4">
          <MissionMetricGrid />
        </div>
      </div>
      <div className="relative h-[144px]">
        <Image src="/assets/backgrounds/hero-stadium-main.png" alt="Stadium" fill sizes="390px" className="object-cover object-[center_70%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,21,34,0.12),rgba(7,21,34,0.5))]" />
      </div>
    </section>
  );
}
