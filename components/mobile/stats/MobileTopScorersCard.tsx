import { topScorers } from "@/lib/siteData";
import { MobileFlag } from "../MobileFlag";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function MobileTopScorersCard({ scorers = topScorers }: { scorers?: typeof topScorers }) {
  return (
    <section className="rounded-[16px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.26)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-black leading-tight text-white">Scorer Source Check</h2>
        <a href="/stats" className="text-[14px] font-bold text-green">
          View Player Status
        </a>
      </div>

      <div className="mt-4 grid grid-cols-[18px_minmax(0,1.35fr)_58px_42px] gap-2 text-[12px] text-white/56">
        <span>#</span>
        <span>PLAYER</span>
        <span>TEAM</span>
        <span className="text-right">GOALS</span>
      </div>

      <div className="mt-3 space-y-3">
        {scorers.map((scorer) => (
          <div key={`${scorer.player}-${scorer.team}`} className="grid grid-cols-[18px_minmax(0,1.35fr)_58px_42px] items-center gap-2">
            <span className="text-[15px] text-white">{scorer.rank}</span>
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[11px] font-bold text-white/82">
                {initials(scorer.player)}
              </span>
              <span className="min-w-0 truncate text-[13px] text-white">{scorer.player}</span>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <MobileFlag code={scorer.team} size={22} />
              <span className="text-[13px] text-white/74">{scorer.team}</span>
            </div>
            <span className="text-right text-[15px] text-white">{scorer.goals}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
