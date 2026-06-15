import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { relatedLiveMatches, type RelatedLiveMatch } from "@/lib/live-center/mockData";

function scoreDisplay(match: RelatedLiveMatch) {
  return match.homeScore === 0 && match.awayScore === 0 ? "--" : `${match.homeScore} - ${match.awayScore}`;
}

function RelatedLiveMatchCard({ match }: { match: RelatedLiveMatch }) {
  return (
    <article className="rounded-[7px] bg-[#061523] p-4 text-white" style={{ backgroundImage: "linear-gradient(180deg,rgba(4,15,27,0.76),rgba(4,15,27,0.95)),url('/assets/live-center/backgrounds/live-center-dark-stadium-card.png')", backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="flex items-center justify-between text-[12px] font-semibold">
        <span className="rounded-[5px] bg-green/18 px-3 py-1.5 text-green">{match.minute}</span>
        <span className="text-white/72">{match.group}</span>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_120px_1fr] items-center gap-3 text-center">
        <div className="flex flex-col items-center">
          <span className="relative h-9 w-9 overflow-hidden rounded-full border border-white bg-white">
            <Image src={match.home.flag} alt={`${match.home.name} flag`} fill sizes="36px" className="object-cover object-center" />
          </span>
          <span className="mt-2 text-[12px] font-black">{match.home.code}</span>
        </div>
        <div className="text-center">
          <div className="text-[30px] font-black leading-none tracking-[-0.035em]">
            {scoreDisplay(match)}
          </div>
          <div className="mt-2 truncate text-[11px] text-white/62">{match.venue}</div>
        </div>
        <div className="flex flex-col items-center">
          <span className="relative h-9 w-9 overflow-hidden rounded-full border border-white bg-white">
            <Image src={match.away.flag} alt={`${match.away.name} flag`} fill sizes="36px" className="object-cover object-center" />
          </span>
          <span className="mt-2 text-[12px] font-black">{match.away.code}</span>
        </div>
      </div>
      <div className="mt-5">
        <div className="mb-1 text-[10px] uppercase tracking-[0.18em] text-white/50">Momentum</div>
        <div className="grid grid-cols-12 gap-1">
          {match.momentum.map((segment, index) => (
            <span key={`${segment}-${index}`} className={`h-[4px] rounded-full ${segment === "green" ? "bg-green" : segment === "red" ? "bg-[#EF4444]" : "bg-white/16"}`} />
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 text-center">
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/44">Possession</div>
          <div className="mt-1 text-[18px] font-black">{match.possession}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/44">Shots</div>
          <div className="mt-1 text-[18px] font-black">{match.shots}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-white/44">On Target</div>
          <div className="mt-1 text-[18px] font-black">{match.onTarget}</div>
        </div>
      </div>
    </article>
  );
}

export function RelatedLiveMatches({ matches = relatedLiveMatches }: { matches?: RelatedLiveMatch[] }) {
  return (
    <section className="rounded-[8px] border border-[#E0E7EF] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.06)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[20px] font-bold text-[#071522]">Related Live Matches</h2>
        <Link href="/live" className="inline-flex min-h-7 items-center gap-2 text-[12px] font-semibold text-[#155EEF]">
          View All Live
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="space-y-3">
        {matches.map((match) => (
          <RelatedLiveMatchCard key={`${match.home.code}-${match.away.code}`} match={match} />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2 text-[11px] text-[#91A4B7]">
        <span className="h-2 w-2 rounded-full bg-green" />
        Live source status updates after verification
      </div>
    </section>
  );
}
