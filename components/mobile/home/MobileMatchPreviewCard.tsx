import type { TodayMatch } from "@/lib/mockData";
import { MobileFlag } from "../MobileFlag";

export function MobileMatchPreviewCard({ match }: { match: TodayMatch }) {
  return (
    <article className="rounded-[10px] border border-white/[0.08] bg-[#071522] p-3">
      <div className="flex items-center justify-between text-[10px] text-white/55">
        <span>{match.time} · {match.group}</span>
        {match.featured ? <span className="rounded-[5px] bg-green/15 px-2 py-1 text-[8px] font-semibold uppercase text-green">Featured</span> : null}
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex items-center gap-2">
          <MobileFlag code={match.home.code} size={30} />
          <span className="text-[12px] font-semibold">{match.home.code}</span>
        </div>
        <span className="text-[8px] uppercase text-white/35">vs</span>
        <div className="flex items-center justify-end gap-2">
          <span className="text-[12px] font-semibold">{match.away.code}</span>
          <MobileFlag code={match.away.code} size={30} />
        </div>
      </div>
    </article>
  );
}
