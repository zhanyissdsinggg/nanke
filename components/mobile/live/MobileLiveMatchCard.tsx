import type { LiveMatch } from "@/lib/mockData";
import { ArrowRight, Clock3, MapPin } from "lucide-react";
import Link from "next/link";
import { MobileFlag } from "../MobileFlag";
import { MobileMatchStatsBar } from "./MobileMatchStatsBar";
import { MobileMomentumBar } from "./MobileMomentumBar";

function scoreDisplay(match: LiveMatch) {
  return match.homeScore === 0 && match.awayScore === 0 ? "--" : `${match.homeScore} - ${match.awayScore}`;
}

export function MobileLiveMatchCard({ match }: { match: LiveMatch }) {
  return (
    <article className="relative overflow-hidden rounded-[15px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="absolute inset-0 bg-[url('/assets/mobile-pages/backgrounds/dark-stadium-card.png')] bg-cover bg-center opacity-[0.18]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,21,34,0.56),rgba(7,21,34,0.96))]" />
      <div className="relative flex items-start justify-between">
        <div className="inline-flex rounded-[9px] bg-green/18 px-3 py-1.5 text-[15px] font-bold leading-none text-green">
          {match.minute}
        </div>
        <div className="pr-1 text-right text-[14px] font-medium text-white/72">{match.group}</div>
      </div>

      <div className="relative mt-4 flex items-center gap-3 text-center">
        <div className="flex min-w-0 flex-1 flex-col items-center overflow-hidden">
          <MobileFlag code={match.home.code} size={50} />
          <div className="mt-3 text-[24px] font-black leading-none text-white">{match.home.code}</div>
          <div className="mt-1 max-w-full truncate text-[12px] font-medium text-white/72">{match.home.name}</div>
        </div>
        <div className="min-w-[74px] text-center">
          <div className="text-[28px] font-black leading-none tracking-[-0.02em] text-white">
            {scoreDisplay(match)}
          </div>
          <div className="mt-3 flex min-w-0 items-center justify-center gap-1.5 text-[14px] leading-tight text-white/66">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">{match.venue}</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center overflow-hidden">
          <MobileFlag code={match.away.code} size={50} />
          <div className="mt-3 text-[24px] font-black leading-none text-white">{match.away.code}</div>
          <div className="mt-1 max-w-full truncate text-[12px] font-medium text-white/72">{match.away.name}</div>
        </div>
      </div>

      <div className="relative mt-5">
        <MobileMomentumBar segments={match.momentum} />
      </div>

      <div className="relative mt-4 grid grid-cols-3 items-stretch divide-x divide-white/[0.09] border-t border-white/[0.07] pt-4">
        <MobileMatchStatsBar label="Possession" value={match.possession[0]} />
        <MobileMatchStatsBar label="Shots" value={match.shots[0]} />
        <MobileMatchStatsBar label="On Target" value={match.onTarget[0]} />
      </div>

      <Link href="/live/brazil-vs-sweden" className="relative mt-4 inline-flex h-[44px] w-full items-center justify-center gap-3 rounded-[8px] border border-green bg-green/5 text-[15px] font-bold text-green">
        Live Center
        <ArrowRight className="h-5 w-5" />
      </Link>
    </article>
  );
}
