import { Flag, Gauge, Goal, Hand, LocateFixed, ShieldCheck } from "lucide-react";

import type { LiveCenterStat } from "@/lib/live-center/mockData";

const icons = {
  donut: Gauge,
  shots: Goal,
  target: LocateFixed,
  accuracy: ShieldCheck,
  corner: Flag,
  foul: Hand,
};

export function LiveStatCard({ stat }: { stat: LiveCenterStat }) {
  const Icon = icons[stat.visual];

  return (
    <div className="min-h-[94px] rounded-[7px] border border-white/10 bg-[#071827]/76 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      <div className="flex items-center justify-center gap-2 text-[12px] font-semibold text-white">
        <Icon className="h-4 w-4 text-white/78" />
        <span>{stat.label}</span>
      </div>
      <div className="mt-5 grid grid-cols-[1fr_42px_1fr] items-center gap-3">
        <span className="text-[22px] font-bold leading-none text-green">{stat.homeValue}</span>
        <div className="relative mx-auto h-9 w-9 rounded-full border-[5px] border-white/18">
          <span className="absolute inset-[-5px] rounded-full border-[5px] border-l-green border-t-green border-r-[#EF4444] border-b-[#EF4444]" />
        </div>
        <span className="text-right text-[22px] font-bold leading-none text-[#EF4444]">{stat.awayValue}</span>
      </div>
    </div>
  );
}
