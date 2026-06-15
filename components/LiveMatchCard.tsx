import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { LiveMatch } from "@/lib/mockData";
import { FlagBadge } from "./FlagBadge";
import { LiveMomentum } from "./LiveMomentum";

function StatBlock({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="text-center">
      <div className="text-[7.5px] uppercase tracking-[0.12em] text-white/[0.44]">{label}</div>
      <div className="mt-0.5 text-[0.72rem] font-semibold leading-none text-white">{value}</div>
    </div>
  );
}

function scoreDisplay(match: LiveMatch) {
  return match.homeScore === 0 && match.awayScore === 0 ? "--" : `${match.homeScore} - ${match.awayScore}`;
}

function statDisplay(values: [number, number], suffix = "") {
  return values[0] === 0 && values[1] === 0 ? "--" : `${values[0]}${suffix}`;
}

export function LiveMatchCard({ match }: { match: LiveMatch; onOpen?: () => void }) {
  return (
    <article className="overflow-hidden rounded-[8px] border border-white/[0.08] bg-[linear-gradient(180deg,#07131F,#0B1D2D)] p-2.5 text-white shadow-[0_12px_24px_rgba(6,17,29,0.14)]">
      <div className="flex items-center justify-between text-[9px] text-white/[0.68]">
        <span className="rounded-[5px] bg-green/[0.15] px-2 py-[0.24rem] font-semibold text-green">{match.minute}</span>
        <span className="font-medium tracking-[0.07em]">{match.group}</span>
      </div>

      <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
        <div className="text-center">
          <FlagBadge
            code={match.home.code}
            fallback={match.home.flag}
            sizeClass="mx-auto h-[30px] w-[30px] min-[1100px]:h-[32px] min-[1100px]:w-[32px]"
            innerClassName="border-white/[0.14]"
          />
          <div className="mt-0.5 text-[0.72rem] font-semibold">{match.home.code}</div>
        </div>
        <div className="text-center">
          <div className="text-[1.38rem] font-semibold leading-none tracking-tight min-[1100px]:text-[1.48rem]">
            {scoreDisplay(match)}
          </div>
          <div className="mt-0.5 min-h-[14px] text-[8px] leading-[1.2] text-white/[0.54]">{match.venue}</div>
        </div>
        <div className="text-center">
          <FlagBadge
            code={match.away.code}
            fallback={match.away.flag}
            sizeClass="mx-auto h-[30px] w-[30px] min-[1100px]:h-[32px] min-[1100px]:w-[32px]"
            innerClassName="border-white/[0.14]"
          />
          <div className="mt-0.5 text-[0.72rem] font-semibold">{match.away.code}</div>
        </div>
      </div>

      <div className="mt-2 rounded-[6px] border border-white/[0.06] bg-white/[0.025] p-2">
        <LiveMomentum match={match} compact />
      </div>

      <div className="mt-1.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-1.5">
        <StatBlock label="Possession" value={statDisplay(match.possession, "%")} />
        <StatBlock label="Shots" value={statDisplay(match.shots)} />
        <StatBlock label="On Target" value={statDisplay(match.onTarget)} />
      </div>

      <Link
        href="/live/brazil-vs-sweden"
        className="mt-1.5 inline-flex h-[25px] w-full items-center justify-center gap-2 rounded-[5px] border border-white/[0.18] bg-white/5 px-4 text-[9.5px] font-semibold text-green transition hover:border-green/30 hover:bg-green/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/[0.65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1D2D]"
      >
        Live Center
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </article>
  );
}
