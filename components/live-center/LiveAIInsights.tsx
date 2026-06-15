import { ArrowRight, Info, TrendingUp } from "lucide-react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { liveCenterAI } from "@/lib/live-center/mockData";

type LiveCenterAI = typeof liveCenterAI;

export function LiveAIInsights({ ai = liveCenterAI, onViewFullAnalysis }: { ai?: LiveCenterAI; onViewFullAnalysis: () => void }) {
  const hasPlaceholderProbabilities = ai.probabilities.home === 34 && ai.probabilities.draw === 33 && ai.probabilities.away === 33;
  const hasSourcedProbabilities = ai.probabilities.home > 0 && ai.probabilities.draw > 0 && ai.probabilities.away > 0 && !hasPlaceholderProbabilities;

  return (
    <section className="rounded-[8px] border border-[#E0E7EF] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.06)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[20px] font-bold text-[#071522]">Live AI Match Intelligence</h2>
        <span className="inline-flex items-center gap-2 whitespace-nowrap text-[12px] font-semibold text-[#0B7251]">
          Source check pending
          <span className="h-2 w-2 rounded-full bg-green" />
        </span>
      </div>

      <div className="rounded-[6px] border border-[#E0E7EF] bg-white p-4">
        <div className="mb-5 inline-flex items-center gap-2 text-[13px] font-bold text-[#071522]">
          Win Probability
          <Info className="h-3.5 w-3.5 text-[#91A4B7]" />
        </div>
        <div className="grid grid-cols-3 divide-x divide-[#E0E7EF] text-center">
          <div>
            <div className="text-[13px] text-[#334155]">Brazil Win</div>
            <div className="mt-2 text-[30px] font-black tracking-[-0.04em] text-[#071522]">{hasSourcedProbabilities ? `${ai.probabilities.home}%` : "--"}</div>
          </div>
          <div>
            <div className="text-[13px] text-[#334155]">Draw</div>
            <div className="mt-2 text-[30px] font-black tracking-[-0.04em] text-[#64748B]">{hasSourcedProbabilities ? `${ai.probabilities.draw}%` : "--"}</div>
          </div>
          <div>
            <div className="text-[13px] text-[#334155]">Sweden Win</div>
            <div className="mt-2 text-[30px] font-black tracking-[-0.04em] text-[#334155]">{hasSourcedProbabilities ? `${ai.probabilities.away}%` : "--"}</div>
          </div>
        </div>
        <div className={hasSourcedProbabilities ? "mt-5 grid grid-cols-[58fr_27fr_15fr] gap-1" : "mt-5 grid grid-cols-3 gap-1"}>
          <span className={`h-2 rounded-full ${hasSourcedProbabilities ? "bg-green" : "bg-[#DCE5EE]"}`} />
          <span className="h-2 rounded-full bg-[#AAB4C0]" />
          <span className={`h-2 rounded-full ${hasSourcedProbabilities ? "bg-[#EF4444]" : "bg-[#DCE5EE]"}`} />
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {ai.cards.map((card) => (
          <div key={card.title} className="min-h-[126px] rounded-[6px] border border-[#E0E7EF] bg-white p-4">
            <div className="inline-flex items-center gap-2 text-[12px] font-bold text-[#071522]">
              {card.title}
              <Info className="h-3.5 w-3.5 text-[#91A4B7]" />
            </div>
            <div className={`mt-4 text-[24px] font-black leading-none tracking-[-0.035em] ${card.tone === "green" ? "text-[#0C9F68]" : "text-[#071522]"}`}>{card.value}</div>
            <div className={`mt-1 text-[13px] font-bold ${card.tone === "green" ? "text-[#0C9F68]" : "text-[#071522]"}`}>
              {card.title === "Prediction Shift" ? <TrendingUp className="mr-1 inline h-4 w-4" /> : null}
              {card.detail}
            </div>
            <div className="mt-2 text-[11px] text-[#64748B]">{card.note}</div>
          </div>
        ))}
      </div>

      <FeedbackButton message="Full AI analysis loaded." onClick={(event) => { event.preventDefault(); onViewFullAnalysis(); }} className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-[5px] border border-[#E0E7EF] bg-white text-[12px] font-semibold text-[#0B7251] transition hover:bg-[#F7FAFD]">
        View Full AI Analysis
        <ArrowRight className="h-4 w-4" />
      </FeedbackButton>
    </section>
  );
}
