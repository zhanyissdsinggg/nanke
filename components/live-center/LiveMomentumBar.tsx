import type { LiveCenterTeam } from "@/lib/live-center/mockData";

export function LiveMomentumBar({
  home,
  away,
  segments,
}: {
  home: LiveCenterTeam;
  away: LiveCenterTeam;
  segments: Array<"green" | "red" | "neutral">;
}) {
  const hasVerifiedMomentum = segments.some((segment) => segment === "green" || segment === "red");

  return (
    <section className="mx-auto mt-6 max-w-[1180px]">
      <h2 className="text-center text-[14px] font-semibold text-white/92">Live Momentum</h2>
      <div className="mt-5 flex items-center justify-between text-[11px] font-bold tracking-[0.04em]">
        <span className="text-green">{home.name} Pressure</span>
        <span className="text-[#EF4444]">{away.name} Pressure</span>
      </div>
      <div className="relative mt-3">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }}>
          {segments.map((segment, index) => (
            <span
              key={`${segment}-${index}`}
              className={`h-[7px] rounded-full ${
                segment === "green" ? "bg-green" : segment === "red" ? "bg-[#EF4444]" : "bg-white/[0.18]"
              }`}
            />
          ))}
        </div>
        <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-[0_0_0_5px_rgba(22,199,132,0.22),0_12px_24px_rgba(0,0,0,0.38)]" />
      </div>
      <div className="mt-3 grid gap-2 text-[12px] font-medium text-[#91A4B7] sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <span className="text-green">Green represents {home.name} advantage</span>
        <span className="text-center text-white/72">Current momentum balance</span>
        <span className="text-[#EF4444] sm:text-right">Red represents {away.name} advantage</span>
      </div>
      <p className="mt-2 text-center text-[12px] font-medium text-[#91A4B7]">
        {hasVerifiedMomentum ? `${home.name} and ${away.name} momentum is updating from verified live events.` : "Momentum stays pending until verified live source data is connected."}
      </p>
    </section>
  );
}
