import type { LiveMatch } from "@/lib/mockData";

type MomentumSegment = "green" | "red" | "neutral";

export function LiveMomentum({ match, compact = false }: { match: LiveMatch; compact?: boolean }) {
  const segments: MomentumSegment[] = [...match.momentum, "neutral", "neutral", "neutral"];
  const homePressure = segments.filter((segment) => segment === "green").length;
  const awayPressure = segments.filter((segment) => segment === "red").length;
  const leadingTeam = homePressure >= awayPressure ? match.home.name : match.away.name;
  const hasVerifiedMomentum = homePressure > 0 || awayPressure > 0;

  return (
    <div className={compact ? "space-y-1.5" : "space-y-2"}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className={`${compact ? "text-[8px]" : "text-[9px]"} font-bold tracking-[0.08em] text-white/48`}>Live Momentum</div>
          <div className={`${compact ? "mt-1 text-[8.5px]" : "mt-1.5 text-[10px]"} font-semibold text-white/72`}>
            {match.home.name} Pressure
          </div>
        </div>
        <div className={`${compact ? "text-[8.5px]" : "text-[10px]"} self-end text-right font-semibold text-white/72`}>
          {match.away.name} Pressure
        </div>
      </div>

      <div className="relative">
        <div className={`grid grid-cols-12 ${compact ? "gap-[3px]" : "gap-1"}`}>
          {segments.map((segment, index) => (
            <span
              key={`${match.home.code}-${match.away.code}-momentum-${index}`}
              className={`${compact ? "h-[4px]" : "h-[5px]"} rounded-full shadow-[0_0_14px_rgba(0,0,0,0.18)] ${
                segment === "green"
                  ? "bg-green"
                  : segment === "red"
                    ? "bg-[#F04438]"
                    : "bg-white/18"
              }`}
            />
          ))}
        </div>
        <span
          aria-hidden="true"
          className={`${compact ? "h-2.5 w-2.5" : "h-3 w-3"} absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 bg-[#071522] shadow-[0_0_0_4px_rgba(255,255,255,0.08),0_0_16px_rgba(255,255,255,0.22)]`}
        />
      </div>

      <p className={`${compact ? "text-[8.5px]" : "text-[10.5px]"} leading-[1.45] text-white/62`}>
        {hasVerifiedMomentum
          ? `${leadingTeam} are creating more pressure over the last 10 minutes.`
          : "Momentum stays pending until verified live source data is connected."}
      </p>

      <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${compact ? "text-[7.5px]" : "text-[9px]"} font-medium text-white/48`}>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-green" />
          {match.home.name} advantage
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F04438]" />
          {match.away.name} advantage
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full border border-white/70 bg-transparent" />
          Current momentum balance
        </span>
      </div>
    </div>
  );
}
