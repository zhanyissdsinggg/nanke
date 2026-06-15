import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

function RingValue({
  value,
  children,
  size = 39,
}: {
  value: number;
  children: ReactNode;
  size?: number;
}) {
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-full text-[17px] font-black text-white"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(#16C784 ${Math.min(value, 100) * 3.6}deg, rgba(255,255,255,0.14) 0deg)`,
      }}
    >
      <span className="absolute inset-[5px] rounded-full bg-[#071522]" />
      <span className="relative">{children}</span>
    </span>
  );
}

export function MobileScoreMetricRow({
  confidence,
  watchScore,
  trend = "+5%",
}: {
  confidence: number;
  watchScore: number;
  trend?: string;
}) {
  const confidenceDisplay = confidence > 0 ? `${confidence}%` : "--";
  const watchScoreDisplay = watchScore > 0 ? watchScore : "--";

  return (
    <div className="grid grid-cols-3 divide-x divide-white/[0.08] border-t border-white/[0.07] pt-4 text-center">
      <div className="px-2">
        <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/66">AI Confidence</div>
        <div className="mt-2 flex items-center justify-center gap-2">
          <RingValue value={confidence} size={36}>
            <span className="sr-only">{confidence > 0 ? `${confidence}%` : "Pending"}</span>
          </RingValue>
          <span className="text-[18px] font-black leading-tight text-green">{confidenceDisplay}</span>
        </div>
        <div className="mt-1.5 text-[10px] text-white/70">{confidence > 0 ? "High" : "Pending"}</div>
      </div>
      <div className="px-2">
        <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/66">Watch Score</div>
        <div className="mt-2">
          <RingValue value={Math.round((watchScore / 10) * 100)}>
            {watchScoreDisplay}
          </RingValue>
        </div>
        <div className="mt-1.5 text-[10px] text-green">{watchScore > 0 ? (watchScore >= 8 ? "Very High" : "High") : "Pending"}</div>
      </div>
      <div className="px-2">
        <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/66">Confidence Trend</div>
        <div className="mt-2 flex items-center justify-center gap-1 text-[21px] font-black leading-tight text-green">
          <ArrowUpRight className="h-5 w-5" />
          {trend}
        </div>
        <div className="mt-1.5 text-[10px] text-white/70">vs yesterday</div>
      </div>
    </div>
  );
}
