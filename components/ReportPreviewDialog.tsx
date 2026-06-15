"use client";

import { ActionModal } from "@/components/ActionModal";
import type { MatchReportResponse } from "@/lib/apiClient";

type ReportPreviewDialogProps = {
  report: MatchReportResponse | null;
  onClose: () => void;
};

export function ReportPreviewDialog({ report, onClose }: ReportPreviewDialogProps) {
  return (
    <ActionModal
      open={Boolean(report)}
      onClose={onClose}
      eyebrow={report?.status === "full" ? "Full Report" : "Report Preview"}
      title={report?.title ?? "Match Report"}
      description={report?.summary}
    >
      <div className="grid gap-4">
        {(report?.sections ?? []).map((section) => (
          <article key={section.heading} className="rounded-[12px] border border-white/10 bg-white/[0.045] p-4">
            <h3 className="text-[14px] font-black text-white">{section.heading}</h3>
            <p className="mt-2 text-[13px] leading-6 text-white/68">{section.body}</p>
          </article>
        ))}
        {report?.sources?.length ? (
          <div className="rounded-[12px] border border-white/10 bg-white/[0.035] p-4">
            <h3 className="text-[12px] font-black uppercase tracking-[0.16em] text-green">Sources</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {report.sources.map((source) => (
                <span key={source} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[12px] font-semibold text-white/72">
                  {source}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </ActionModal>
  );
}
