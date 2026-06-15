import { ArrowRight } from "lucide-react";
import Image from "next/image";

import { FeedbackButton } from "@/components/FeedbackButton";

function ProgressLine({ label, value, display }: { label: string; value: number; display: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[12px] font-semibold text-[#071522]">
        <span>{label}</span>
        <span>{display}</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-[#DDE7F0]">
        <div className="h-full rounded-full bg-green" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function PlayerTeamInsights({ onViewHeatMap, onViewTeamShape }: { onViewHeatMap: () => void; onViewTeamShape: () => void }) {
  return (
    <section className="rounded-[8px] border border-[#E0E7EF] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.06)]">
      <h2 className="text-[20px] font-bold text-[#071522]">Player &amp; Team Insights</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-[6px] border border-[#E0E7EF] bg-white p-4">
          <div className="mb-4 inline-flex items-center gap-2 text-[13px] font-bold text-[#071522]">
            <span className="relative h-5 w-5 overflow-hidden rounded-full">
              <Image src="/assets/live-center/flags/flag-brazil.png" alt="" fill sizes="20px" className="object-cover object-center" />
            </span>
            Brazil Key Influence
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#12304A,#D9B08C)] text-[22px] font-black text-white">SC</div>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-bold text-[#071522]">Source check pending</div>
              <div className="mt-1 text-[12px] text-[#64748B]">Player influence unavailable</div>
            </div>
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border border-green/25 bg-green/10 text-green">
              <div className="text-[18px] font-black">--</div>
              <div className="text-[9px] text-[#64748B]">Score</div>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            <ProgressLine label="Touches" value={0} display="--" />
            <ProgressLine label="Key Passes" value={0} display="--" />
            <ProgressLine label="Shots" value={0} display="--" />
            <ProgressLine label="Duels Won" value={0} display="--" />
          </div>
          <FeedbackButton message="Load player heat map." onClick={(event) => { event.preventDefault(); onViewHeatMap(); }} className="mt-5 inline-flex h-9 w-full items-center justify-center gap-2 text-[12px] font-semibold text-[#0B7251]">
            View Player Heat Map
            <ArrowRight className="h-4 w-4" />
          </FeedbackButton>
        </div>

        <div className="rounded-[6px] border border-[#E0E7EF] bg-white p-4">
          <div className="mb-4 inline-flex items-center gap-2 text-[13px] font-bold text-[#071522]">
            <span className="relative h-5 w-5 overflow-hidden rounded-full">
              <Image src="/assets/live-center/flags/flag-sweden.png" alt="" fill sizes="20px" className="object-cover object-center" />
            </span>
            Sweden Defensive Shape
          </div>
          <div
            className="h-[158px] rounded-[5px] border border-[#C9D6E3] bg-cover bg-center opacity-90"
            style={{ backgroundImage: "linear-gradient(135deg,rgba(22,199,132,0.26),rgba(255,255,255,0.36)),url('/assets/live-center/backgrounds/live-center-reference-hero-crop.png')" }}
          />
          <div className="mt-5 flex items-center justify-between text-[12px] font-semibold text-[#071522]">
            <span>Compactness Score</span>
            <span className="text-green">--</span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-[#DDE7F0]">
            <div className="h-full w-0 rounded-full bg-green" />
          </div>
          <FeedbackButton message="Load team shape." onClick={(event) => { event.preventDefault(); onViewTeamShape(); }} className="mt-5 inline-flex h-9 w-full items-center justify-center gap-2 text-[12px] font-semibold text-[#0B7251]">
            View Team Shape
            <ArrowRight className="h-4 w-4" />
          </FeedbackButton>
        </div>
      </div>
    </section>
  );
}
