import type { TodayMatch } from "@/lib/mockData";
import { FlagBadge } from "./FlagBadge";

function TeamToken({ flag, code }: { flag: string; code: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 text-center">
      <FlagBadge
        code={code}
        fallback={flag}
        sizeClass="h-[35px] w-[35px] min-[1100px]:h-[39px] min-[1100px]:w-[39px]"
        innerClassName="border-[#E2E8F0] bg-[#F8FBFF]"
      />
      <span className="text-[0.88rem] font-semibold tracking-[0] text-ink">{code}</span>
    </div>
  );
}

export function TodayMatchCard({ match, onPreview }: { match: TodayMatch; onPreview: () => void }) {
  const confidenceDisplay = match.confidence > 0 ? `${match.confidence}%` : "--";
  const watchScoreDisplay = match.watchScore > 0 ? match.watchScore : "--";

  return (
    <article
      role="button"
      tabIndex={0}
      className="flex h-full flex-col rounded-[6px] border border-[#E5EAF0] bg-white p-[10px] shadow-[0_8px_18px_rgba(8,24,39,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_22px_rgba(8,24,39,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/[0.55] focus-visible:ring-offset-2"
      onClick={onPreview}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPreview();
        }
      }}
    >
      <div className="grid grid-cols-[auto_1fr_auto] items-start gap-1.5 text-[7.75px] font-semibold uppercase leading-none tracking-[0.08em] text-muted">
        <div className="flex items-center gap-1.5 leading-none">
          {match.featured ? (
            <span className="rounded-[6px] bg-green px-2.5 py-1 text-[8px] text-white">Featured</span>
          ) : null}
          <span>{match.time}</span>
        </div>
        <span />
        <span className="pt-[1px] text-right">{match.group}</span>
      </div>

      <div className="mt-2 flex items-start justify-between gap-2">
        <TeamToken flag={match.home.flag} code={match.home.code} />
        <span className="pt-[15px] text-[8px] font-semibold uppercase tracking-[0.18em] text-muted">vs</span>
        <TeamToken flag={match.away.flag} code={match.away.code} />
      </div>

      <div className="mt-1.5 min-h-[21px] text-center text-[9px] leading-[1.3] text-muted">{match.venue}</div>

      <div className="mt-2 space-y-[5px] border-t border-[#EEF2F6] pt-2">
        <div className="flex items-center justify-between text-[10.75px]">
          <span className="text-muted">AI Confidence</span>
          <span className="font-semibold text-ink">{confidenceDisplay}</span>
        </div>
        <div className="flex items-center justify-between text-[10.75px]">
          <span className="text-muted">Watch Score</span>
          <span className="font-semibold text-green">{watchScoreDisplay}</span>
        </div>
      </div>

    </article>
  );
}
