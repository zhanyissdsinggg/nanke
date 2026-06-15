import Image from "next/image";
import { FileText, Lock } from "lucide-react";

import { UnlockPredictionButton } from "@/components/UnlockPredictionButton";
import type { ProReport } from "@/lib/mockData";
import { ReportBadge } from "./ReportBadge";

export function MobileReportListCard({ report }: { report: ProReport }) {
  return (
    <article className="relative overflow-hidden rounded-[16px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="absolute inset-0 bg-[url('/assets/mobile-pages/backgrounds/dark-stadium-card.png')] bg-cover bg-center opacity-[0.12]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,21,34,0.56),rgba(7,21,34,0.94))]" />

      <div className="relative grid min-w-0 grid-cols-[112px_minmax(0,1fr)] gap-3.5">
        <div className="relative h-[154px] overflow-hidden rounded-[12px]">
          <Image src={report.cover} alt={report.title} fill sizes="112px" className="object-cover object-center" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,11,18,0.06),rgba(2,11,18,0.32))]" />
        </div>
        <div className="min-w-0">
          <ReportBadge label={report.badge} accent={report.accent} />
          <h2 className="mt-3 text-[20px] font-black leading-[1.12] text-white">{report.title}</h2>
          <div className="mt-2 text-[13px] uppercase tracking-[0.06em] text-white/56">{report.subtitle}</div>
          <div className="mt-4 border-t border-white/[0.08] pt-4">
            <div className="grid min-w-0 grid-cols-2 gap-2 text-[12px] text-white/72">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-green">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-green/25 bg-green/10">
                  <FileText className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 truncate"><span className="font-bold text-white">{report.insights}</span> insights</span>
              </span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/12 bg-white/[0.04]">
                  <Lock className="h-3.5 w-3.5 text-gold" />
                </span>
                <span className="min-w-0 truncate"><span className="font-bold text-white">{report.pages}</span> pages</span>
              </span>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <UnlockPredictionButton
              label={`Unlock report for ${report.title}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/45 bg-gold/10 text-gold transition hover:bg-gold/16"
            >
              <Lock className="h-[18px] w-[18px]" />
            </UnlockPredictionButton>
          </div>
        </div>
      </div>
    </article>
  );
}
