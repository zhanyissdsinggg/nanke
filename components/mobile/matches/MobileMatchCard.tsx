import { FeedbackButton } from "@/components/FeedbackButton";
import type { TodayMatch } from "@/lib/mockData";
import { predictionQueryHref } from "@/lib/matchLinks";
import { ArrowRight, Clock3, MapPin } from "lucide-react";
import { MobileFlag } from "../MobileFlag";
import { MobileScoreMetricRow } from "./MobileScoreMetricRow";

export function MobileMatchCard({
  match,
  trend,
}: {
  match: TodayMatch;
  trend: string;
}) {
  function openMatchPreview() {
    window.location.assign(predictionQueryHref(match));
  }

  return (
    <article className="relative overflow-hidden rounded-[15px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="absolute inset-0 bg-[url('/assets/mobile-pages/backgrounds/dark-stadium-card.png')] bg-cover bg-center opacity-[0.16]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,21,34,0.62),rgba(7,21,34,0.96))]" />
      <div className="relative flex items-center justify-between text-[14px] text-[#c7d2df]">
        <span className="inline-flex items-center gap-2">
          <Clock3 className="h-[17px] w-[17px]" />
          {match.time}
        </span>
        <span>{match.group}</span>
      </div>

      <div className="relative mt-5 grid grid-cols-[minmax(0,1fr)_34px_minmax(0,1fr)] items-center gap-1 text-center">
        <div className="flex min-w-0 items-center justify-center gap-3">
          <MobileFlag code={match.home.code} size={48} />
          <div className="min-w-0 text-left">
            <div className="text-[19px] font-black leading-tight text-white">{match.home.code}</div>
            <div className="mt-1 truncate text-[12px] font-medium text-white/72">{match.home.name}</div>
          </div>
        </div>
        <span className="text-[15px] font-medium uppercase tracking-[0.08em] text-white/65">VS</span>
        <div className="flex min-w-0 items-center justify-center gap-3">
          <MobileFlag code={match.away.code} size={48} />
          <div className="min-w-0 text-left">
            <div className="text-[19px] font-black leading-tight text-white">{match.away.code}</div>
            <div className="mt-1 truncate text-[12px] font-medium text-white/72">{match.away.name}</div>
          </div>
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-center gap-2 text-center text-[14px] leading-tight text-white/68">
        <MapPin className="h-[17px] w-[17px] shrink-0 text-white/70" />
        <span className="truncate">{match.venue}</span>
      </div>
      <div className="relative mt-4">
        <MobileScoreMetricRow confidence={match.confidence} watchScore={match.watchScore} trend={trend} />
      </div>
      <FeedbackButton
        message={`${match.home.code} vs ${match.away.code} preview opened.`}
        onClick={(event) => {
          event.preventDefault();
          openMatchPreview();
        }}
        className="relative mt-4 flex h-[44px] w-full items-center justify-center gap-4 rounded-[8px] border border-green bg-green/5 text-[15px] font-bold text-green"
      >
        Match Preview
        <ArrowRight className="h-5 w-5" />
      </FeedbackButton>
    </article>
  );
}
