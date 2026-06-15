import { Lock } from "lucide-react";

import type { ProReport } from "@/lib/mockData";

const badgeClasses: Record<ProReport["accent"], string> = {
  amber: "bg-[#F790091A] text-[#F79009]",
  green: "bg-[#16C7841A] text-green",
  violet: "bg-[#7A5AF81A] text-[#7A5AF8]",
  red: "bg-[#F044381A] text-[#F04438]",
};

const glowClasses: Record<ProReport["accent"], string> = {
  amber: "bg-[radial-gradient(circle_at_top_left,rgba(247,144,9,0.16),transparent_34%)]",
  green: "bg-[radial-gradient(circle_at_top_left,rgba(22,199,132,0.14),transparent_34%)]",
  violet: "bg-[radial-gradient(circle_at_top_left,rgba(122,90,248,0.14),transparent_34%)]",
  red: "bg-[radial-gradient(circle_at_top_left,rgba(240,68,56,0.14),transparent_34%)]",
};

export function ProReportCard({ report, onOpen }: { report: ProReport; onOpen: () => void }) {
  return (
    <article
      role="button"
      tabIndex={0}
      className="relative h-[124px] overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#081827] text-left text-white shadow-[0_12px_24px_rgba(6,17,29,0.14)] transition hover:-translate-y-0.5 hover:border-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/[0.65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081827] min-[1280px]:h-[144px]"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(6,17,29,0.18), rgba(6,17,29,0.18) 28%, rgba(6,17,29,0.42) 58%, rgba(6,17,29,0.88) 100%), url('${report.cover}')`,
        backgroundSize: "100% auto",
        backgroundPosition: "center 72%",
        backgroundRepeat: "no-repeat",
      }}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      <div className={`absolute inset-0 ${glowClasses[report.accent]}`} />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_0%,rgba(255,255,255,0.03)_46%,transparent_100%)]" />

      <div className="absolute left-3 right-3 top-3 z-[1] flex items-start justify-between gap-4">
        <span className={`rounded-[5px] px-2 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.13em] min-[1280px]:px-2.5 min-[1280px]:py-1 min-[1280px]:text-[8px] ${badgeClasses[report.accent]}`}>
          {report.badge}
        </span>
        <div className="h-6 w-6 rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.02))]" />
      </div>

      <div className="absolute inset-x-3 bottom-2.5 z-[1] min-[1280px]:bottom-3">
        <h3 className="max-w-[11.5rem] text-[0.84rem] font-semibold leading-[1.12] tracking-[0] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.38)] min-[1280px]:max-w-[13rem] min-[1280px]:text-[0.94rem]">
          {report.title}
        </h3>
        <p className="mt-0.5 text-[7.5px] font-medium leading-[1.2] text-white/[0.74] drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)] min-[1280px]:mt-1 min-[1280px]:text-[8.4px]">{report.subtitle}</p>
        <div className="mt-1.5 flex items-center justify-between text-[7px] text-white/[0.66] min-[1280px]:mt-2.5 min-[1280px]:text-[8px]">
          <span>{report.insights} Insights</span>
          <span>{report.pages} Pages</span>
        </div>
        <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-1.5 min-[1280px]:mt-1.5 min-[1280px]:pt-1.5">
          <span className="text-[7px] font-semibold uppercase tracking-[0.08em] text-white/[0.68] min-[1280px]:text-[7.8px]">Premium locked</span>
          <Lock className="h-3 w-3 text-gold min-[1280px]:h-3.5 min-[1280px]:w-3.5" />
        </div>
      </div>
    </article>
  );
}
