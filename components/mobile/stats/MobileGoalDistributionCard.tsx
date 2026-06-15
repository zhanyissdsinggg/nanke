const bars = [
  { label: "0-15", value: 0 },
  { label: "16-30", value: 0 },
  { label: "31-45+", value: 0 },
  { label: "46-60", value: 0 },
  { label: "61-75", value: 0 },
  { label: "76-90+", value: 0 },
];

export function MobileGoalDistributionCard({ data = bars }: { data?: typeof bars }) {
  const max = Math.max(...data.map((bar) => bar.value), 1);

  return (
    <section className="rounded-[16px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.26)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-black leading-tight text-white">Goal Distribution Source Check</h2>
        <a href="/stats" className="text-[14px] font-bold text-green">
          View Full Breakdown
        </a>
      </div>
      <div className="mt-5 flex h-[170px] items-end gap-3">
        {data.map((bar) => (
          <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-[14px] font-medium text-white">{bar.value}</span>
            <div className="flex h-[112px] w-full items-end rounded-[10px] bg-white/[0.03] px-2 pb-2">
              <div
                className="w-full rounded-[8px] bg-gradient-to-b from-green to-[#0f7f58]"
                style={{ height: `${Math.max((bar.value / max) * 100, 18)}%` }}
              />
            </div>
            <span className="text-[12px] text-white/56">{bar.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
