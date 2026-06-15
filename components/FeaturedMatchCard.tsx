import { FileText } from "lucide-react";

import type { FeaturedMatch } from "@/lib/mockData";
import { FlagBadge } from "./FlagBadge";

function TeamDisplay({
  code,
  flag,
  name,
  rank,
}: {
  code: string;
  flag: string;
  name: string;
  rank: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
      <FlagBadge
        code={code}
        fallback={flag}
        sizeClass="h-[40px] w-[40px] sm:h-[56px] sm:w-[56px] min-[1100px]:h-[64px] min-[1100px]:w-[64px]"
        innerClassName="border-white/[0.18]"
      />
      <div className="flex min-h-[34px] flex-col items-center justify-start">
        <div className="max-w-[58px] text-[0.66rem] font-semibold uppercase leading-[1.05] tracking-[0] text-white sm:max-w-none sm:text-[0.9rem] min-[1100px]:text-[1.04rem]">
          {name}
        </div>
        <div className="mt-1 text-[9px] uppercase leading-none tracking-[0.14em] text-white/[0.52] sm:text-[9.5px] min-[1100px]:text-[10px]">
          {rank}
        </div>
      </div>
    </div>
  );
}

function ConfidenceRing({ value }: { value: number }) {
  return (
    <div className="relative h-[68px] w-[68px] sm:h-[84px] sm:w-[84px] min-[1100px]:h-[88px] min-[1100px]:w-[88px]">
      <svg viewBox="0 0 116 116" className="h-full w-full -rotate-90">
        <circle cx="58" cy="58" r="48" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
        <circle
          cx="58"
          cy="58"
          r="48"
          fill="none"
          stroke="#16C784"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 48}`}
          strokeDashoffset={`${2 * Math.PI * 48 * (1 - value / 100)}`}
        />
      </svg>
      <div className="absolute inset-[8px] rounded-full border border-white/[0.08] bg-[#0A1825] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)] min-[1100px]:inset-[10px]" />
      <div className="absolute inset-[18px] rounded-full border border-white/[0.06] bg-[#081827] shadow-[inset_0_0_18px_rgba(255,255,255,0.03)] min-[1100px]:inset-[20px]" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[1.08rem] font-semibold leading-none text-white sm:text-[1.4rem] min-[1100px]:text-[1.58rem]">
          {value > 0 ? `${value}%` : "--"}
        </span>
      </div>
    </div>
  );
}

export function FeaturedMatchCard({ match, onOpenReport }: { match: FeaturedMatch; onOpenReport: () => void }) {
  const watchScoreDisplay = match.watchScore > 0 ? match.watchScore : "--";

  return (
    <div
      className="relative mx-auto w-[calc(100vw-48px)] max-w-[780px] min-w-0 overflow-hidden rounded-[8px] border border-white/10 p-[10px] shadow-[0_24px_60px_rgba(2,8,15,0.18)] backdrop-blur-[2px] sm:w-full sm:p-[12px] min-[820px]:min-h-[292px] min-[820px]:p-[13px]"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(5,15,27,0.72), rgba(5,15,27,0.56)), url('/assets/backgrounds/featured-match-card-bg.png')",
        backgroundPosition: "center center",
        backgroundSize: "cover",
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_14%,rgba(140,220,255,0.14),transparent_18%),radial-gradient(circle_at_52%_58%,rgba(22,199,132,0.08),transparent_28%),linear-gradient(135deg,rgba(255,255,255,0.04),transparent_26%,transparent_74%,rgba(255,255,255,0.03))]" />
      <div className="absolute inset-0 rounded-[8px] border border-white/[0.06]" />

      <div className="relative">
        <div className="mb-2 border-b border-white/10 pb-2 min-[820px]:mb-2 min-[820px]:pb-2">
          <div className="flex flex-col gap-2 text-[11px] sm:grid sm:grid-cols-[auto_1fr] sm:items-center">
            <span className="inline-flex w-fit rounded-[7px] bg-[linear-gradient(90deg,rgba(22,199,132,0.14),rgba(22,199,132,0.08))] px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-green sm:px-3 sm:text-[10px]">
              Featured Match
            </span>
            <div className="inline-flex w-fit items-center justify-self-end gap-2 self-start rounded-full border border-white/10 bg-[rgba(7,19,31,0.62)] px-2.5 py-1.5 text-[9px] leading-none text-white/[0.88] sm:self-center sm:px-3 sm:text-[10px]">
              <span className="font-medium leading-none tracking-[0.01em] text-white/80">{match.venue}</span>
              <span className="h-1 w-1 rounded-full bg-white/[0.36]" />
              <span className="font-medium leading-none tracking-[0.01em] text-white/80">{match.time}</span>
            </div>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_74px_minmax(0,1fr)] items-start gap-1 sm:grid-cols-[1fr_120px_1fr] sm:gap-3 min-[820px]:grid-cols-[1fr_132px_1fr] min-[1100px]:grid-cols-[1fr_142px_1fr]">
          <div className="flex justify-center">
            <TeamDisplay code={match.home.code} flag={match.home.flag} name={match.home.name} rank={match.home.fifaRank} />
          </div>
          <div className="flex flex-col items-center gap-2 pt-[2px] sm:gap-2">
            <span className="text-[0.86rem] font-semibold uppercase leading-none tracking-[0.12em] text-white/60 sm:text-[1.08rem] min-[1100px]:text-[1.24rem]">
              VS
            </span>
            <ConfidenceRing value={match.confidence} />
            <div className="text-center">
              <div className="text-[9px] font-bold uppercase leading-none tracking-[0.08em] text-green sm:text-[9.5px] min-[1100px]:text-[10px]">
                AI Confidence
              </div>
            </div>
          </div>
          <div className="flex justify-center">
            <TeamDisplay code={match.away.code} flag={match.away.flag} name={match.away.name} rank={match.away.fifaRank} />
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5 min-[540px]:grid-cols-3 min-[820px]:grid-cols-5 min-[820px]:gap-0">
          <div className="min-w-0 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-center min-[820px]:flex min-[820px]:min-h-[48px] min-[820px]:flex-col min-[820px]:items-center min-[820px]:justify-start min-[820px]:gap-2 min-[820px]:rounded-none min-[820px]:border-0 min-[820px]:bg-transparent min-[820px]:px-3 min-[820px]:py-0 min-[820px]:first:pl-0">
            <div className="text-[8px] font-semibold uppercase leading-none tracking-[0.08em] text-white/[0.54]">AI Lean</div>
            <div className="truncate text-[0.88rem] font-semibold leading-none text-green min-[1100px]:text-[0.95rem]">{match.aiLean}</div>
          </div>
          <div className="min-w-0 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-center min-[820px]:flex min-[820px]:min-h-[48px] min-[820px]:flex-col min-[820px]:items-center min-[820px]:justify-start min-[820px]:gap-2 min-[820px]:rounded-none min-[820px]:border-0 min-[820px]:border-l min-[820px]:border-white/10 min-[820px]:bg-transparent min-[820px]:px-3 min-[820px]:py-0">
            <div className="text-[8px] font-semibold uppercase leading-none tracking-[0.08em] text-white/[0.54]">Watch Score</div>
            <div className="text-[0.88rem] font-semibold leading-none text-white min-[1100px]:text-[0.95rem]">{watchScoreDisplay}</div>
          </div>
          <div className="min-w-0 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-center min-[820px]:flex min-[820px]:min-h-[48px] min-[820px]:flex-col min-[820px]:items-center min-[820px]:justify-start min-[820px]:gap-2 min-[820px]:rounded-none min-[820px]:border-0 min-[820px]:border-l min-[820px]:border-white/10 min-[820px]:bg-transparent min-[820px]:px-3 min-[820px]:py-0">
            <div className="text-[8px] font-semibold uppercase leading-none tracking-[0.08em] text-white/[0.54]">Goal Potential</div>
            <div className="text-[0.88rem] font-semibold leading-none text-white min-[1100px]:text-[0.95rem]">{match.goalPotential}</div>
          </div>
          <div className="min-w-0 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-center min-[820px]:flex min-[820px]:min-h-[48px] min-[820px]:flex-col min-[820px]:items-center min-[820px]:justify-start min-[820px]:gap-2 min-[820px]:rounded-none min-[820px]:border-0 min-[820px]:border-l min-[820px]:border-white/10 min-[820px]:bg-transparent min-[820px]:px-3 min-[820px]:py-0">
            <div className="text-[8px] font-semibold uppercase leading-none tracking-[0.08em] text-white/[0.54]">Upset Risk</div>
            <div className="flex items-baseline justify-center gap-1.5">
              <span className="text-[0.88rem] font-semibold leading-none text-green min-[1100px]:text-[0.95rem]">{match.upsetRisk}</span>
              <span className="text-[9px] leading-none text-white/[0.48]">{match.upsetChance}</span>
            </div>
          </div>
          <div className="col-span-2 min-w-0 rounded-[10px] border border-white/[0.08] bg-white/[0.03] px-2 py-2 text-center min-[540px]:col-span-1 min-[820px]:col-span-1 min-[820px]:flex min-[820px]:min-h-[48px] min-[820px]:flex-col min-[820px]:items-center min-[820px]:justify-start min-[820px]:gap-2 min-[820px]:rounded-none min-[820px]:border-0 min-[820px]:border-l min-[820px]:border-white/10 min-[820px]:bg-transparent min-[820px]:px-3 min-[820px]:py-0 min-[820px]:pr-0">
            <div className="text-[8px] font-semibold uppercase leading-none tracking-[0.08em] text-white/[0.54]">Report</div>
            <div className="flex items-center justify-center gap-1.5 text-[0.88rem] font-semibold leading-none text-green min-[1100px]:text-[0.95rem]">
              <FileText className="h-4 w-4" />
              {match.reportStatus}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-[5px] border border-white/10 bg-[rgba(7,19,31,0.82)] px-5 py-[0.48rem] text-[12px] font-semibold text-white transition hover:border-white/20 hover:bg-[rgba(10,25,40,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07131f] min-[820px]:mt-2 min-[820px]:py-[0.5rem] min-[820px]:text-[12.5px]"
          onClick={onOpenReport}
        >
          <FileText className="h-4 w-4" />
          View Match Report
        </button>
      </div>
    </div>
  );
}
