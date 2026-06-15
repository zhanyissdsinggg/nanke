import { aboutMissionMetrics } from "@/lib/siteData";

export function MissionMetricGrid() {
  const labelMap: Record<string, string> = {
    Sources: "Sources",
    Predictions: "Predictions",
    Reports: "Reports",
    Limits: "Limits",
  };

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {aboutMissionMetrics.map((metric) => (
        <div key={metric.label} className="rounded-[12px] border border-white/[0.08] bg-white/[0.03] px-3 py-3">
          <div className="text-[23px] font-black leading-none text-white">{metric.value}</div>
          <div className="mt-1.5 text-[11px] leading-[1.25] text-white/60">{labelMap[metric.label] ?? metric.label}</div>
        </div>
      ))}
    </div>
  );
}
