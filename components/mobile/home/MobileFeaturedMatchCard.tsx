import { ChevronRight, FileText } from "lucide-react";

import { FeedbackButton } from "@/components/FeedbackButton";
import type { FeaturedMatch } from "@/lib/mockData";
import { predictionQueryHref } from "@/lib/matchLinks";
import { MobileFlag } from "../MobileFlag";

function MiniMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="text-[8px] font-semibold uppercase tracking-[0.08em] text-white/45">{label}</div>
      <div className="mt-1 text-[12px] font-semibold text-white">{value}</div>
    </div>
  );
}

export function MobileFeaturedMatchCard({ match }: { match: FeaturedMatch }) {
  const confidenceDisplay = match.confidence > 0 ? `${match.confidence}%` : "--";
  const watchScoreDisplay = match.watchScore > 0 ? match.watchScore : "--";

  function openMatchReport() {
    window.location.assign(predictionQueryHref(match));
  }

  return (
    <article className="w-full max-w-full overflow-hidden rounded-[12px] border border-green/35 bg-[#071522]/88 px-4 py-3.5 shadow-[0_20px_46px_rgba(0,0,0,0.32)] backdrop-blur">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <div className="text-[13px] font-semibold uppercase tracking-[0.08em] text-white">Featured Match</div>
          <div className="mt-2 truncate text-[10px] leading-[1.35] text-white/55">{match.venue}</div>
        </div>
        <div className="mt-[25px] shrink-0 whitespace-nowrap text-right text-[10px] font-medium leading-[1.35] text-white/68">{match.time}</div>
      </div>

      <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)_34px_minmax(0,1fr)] items-center gap-2 text-center">
        <div className="flex min-w-0 flex-col items-center">
          <MobileFlag code={match.home.code} size={42} />
          <div className="mt-2 text-[13px] font-semibold">{match.home.code}</div>
          <div className="mt-1 text-[9px] text-white/46">{match.home.fifaRank}</div>
        </div>
        <div className="inline-flex h-7 w-7 items-center justify-center justify-self-center rounded-full bg-white/[0.05] text-[10px] font-semibold uppercase text-white/70">vs</div>
        <div className="flex min-w-0 flex-col items-center">
          <MobileFlag code={match.away.code} size={42} />
          <div className="mt-2 text-[13px] font-semibold">{match.away.code}</div>
          <div className="mt-1 text-[9px] text-white/46">{match.away.fifaRank}</div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-col items-center">
        <div className="relative h-[66px] w-[66px] rounded-full bg-[conic-gradient(#16C784_223deg,rgba(255,255,255,0.13)_0deg)] p-[5px]">
          <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0a1825] text-[20px] font-semibold">{confidenceDisplay}</div>
        </div>
        <div className="mt-1.5 text-[10px] text-white/55">AI Confidence</div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-center">
        <MiniMetric label="AI Lean" value={match.home.code} />
        <MiniMetric label="Watch Score" value={watchScoreDisplay} />
        <MiniMetric label="Goal Pot." value={match.goalPotential.split(" ")[0]} />
        <MiniMetric label="Upset Risk" value={match.upsetRisk} />
      </div>

      <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.07] pt-2.5 text-[11px] text-gold">
        <span className="inline-flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Report Available
        </span>
        <ChevronRight className="h-4 w-4 text-white/38" />
      </div>

      <FeedbackButton
        message={`${match.home.code} vs ${match.away.code} report opened.`}
        onClick={(event) => {
          event.preventDefault();
          openMatchReport();
        }}
        className="mt-2.5 h-9 w-full rounded-[7px] bg-green text-[12px] font-semibold text-white"
      >
        View Match Report
      </FeedbackButton>
    </article>
  );
}
