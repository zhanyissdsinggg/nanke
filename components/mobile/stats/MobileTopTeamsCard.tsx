import { possessionLeaders } from "@/lib/siteData";
import { MobileFlag } from "../MobileFlag";

export function MobileTopTeamsCard({ teams = possessionLeaders }: { teams?: typeof possessionLeaders }) {
  return (
    <section className="rounded-[16px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.26)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-black leading-tight text-white">Possession Source Check</h2>
        <a href="/stats" className="text-[14px] font-bold text-green">
          View Source Status
        </a>
      </div>
      <div className="mt-4 space-y-3.5">
        {teams.map((team) => (
          <div key={team.code} className="grid grid-cols-[20px_1fr_1fr_52px] items-center gap-2">
            <span className="text-[13px] font-medium text-white/56">{team.rank}</span>
            <div className="flex min-w-0 items-center gap-2">
              <MobileFlag code={team.code} size={22} />
              <span className="truncate text-[14px] text-white">{team.team}</span>
            </div>
            <div className="h-[6px] rounded-full bg-white/[0.14]">
              <div className="h-full rounded-full bg-green" style={{ width: `${team.value}%` }} />
            </div>
            <span className="text-right text-[14px] text-white/76">{team.value.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}
