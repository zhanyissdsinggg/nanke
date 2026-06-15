"use client";

import { ArrowRight, FileText, LockKeyhole, RefreshCw, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { PageShell } from "@/components/secondary/SecondaryLayout";
import { emitSiteToast } from "@/components/ToastHost";
import { fetchAgentReports, getStoredAuthToken, type AgentReportResponse } from "@/lib/apiClient";

export default function AccountPage() {
  const [reports, setReports] = useState<AgentReportResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getStoredAuthToken()) {
      window.location.assign(`/login?next=${encodeURIComponent("/account")}`);
      return;
    }

    fetchAgentReports()
      .then((response) => {
        setReports(response.reports);
        setError(null);
      })
      .catch(() => {
        setError("Could not load your saved reports.");
        emitSiteToast("Could not load your saved reports.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <PageShell
      activePath="/ai-predictions"
      current="Account"
      title="Account"
      badge="Private"
      subtitle="Review saved Agent reports, plan access, and prediction history from one place."
      action={
        <Link href="/ai-predictions" className="inline-flex h-10 items-center justify-center rounded-[5px] bg-green px-4 text-[12px] font-black text-white">
          New prediction
        </Link>
      }
    >
      <section className="mt-8 grid gap-5 lg:grid-cols-[320px_1fr]">
        <aside className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-green/10 text-green">
            <UserRound className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-[18px] font-black">Prediction access</h2>
          <p className="mt-2 text-[13px] leading-6 text-[#667085]">Your account keeps sourced Agent reports available after checkout.</p>
          <div className="mt-5 rounded-[7px] border border-[#E5EAF0] bg-[#F8FBFE] p-4">
            <div className="flex items-center gap-2 text-[12px] font-black text-[#344054]">
              <LockKeyhole className="h-4 w-4 text-green" />
              Premium predictions
            </div>
            <p className="mt-2 text-[12px] leading-5 text-[#667085]">Use checkout to unlock full professional recommendations and saved report access.</p>
            <Link href="/checkout?product=premium-predictions" className="mt-3 inline-flex h-9 items-center rounded-[5px] bg-green px-3 text-[12px] font-black text-white">
              Manage access
            </Link>
          </div>
        </aside>

        <section className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-black uppercase tracking-[0.18em] text-green">Saved reports</div>
              <h2 className="mt-1 text-[22px] font-black">Agent report history</h2>
            </div>
            {isLoading ? <RefreshCw className="h-5 w-5 animate-spin text-green" /> : null}
          </div>

          {error ? <div className="mt-5 rounded-[7px] border border-[#FECACA] bg-[#FEF2F2] p-4 text-[13px] font-semibold text-[#B42318]">{error}</div> : null}

          {!isLoading && !error && reports.length === 0 ? (
            <div className="mt-5 rounded-[7px] border border-dashed border-[#D9E1EA] bg-[#F8FBFE] p-6 text-center">
              <FileText className="mx-auto h-8 w-8 text-[#98A2B3]" />
              <h3 className="mt-3 text-[16px] font-black">No saved reports yet</h3>
              <p className="mt-2 text-[13px] text-[#667085]">Generate a sourced prediction preview, then unlock the full report when you are ready.</p>
              <Link href="/ai-predictions" className="mt-4 inline-flex h-10 items-center rounded-[5px] bg-green px-4 text-[12px] font-black text-white">
                Start prediction
              </Link>
            </div>
          ) : null}

          {reports.length ? (
            <div className="mt-5 grid gap-3">
              {reports.map((report) => (
                <Link key={report.id} href={`/report/${report.id}`} className="group rounded-[7px] border border-[#E5EAF0] bg-[#F8FBFE] p-4 transition hover:border-green/45 hover:bg-white">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h3 className="text-[16px] font-black text-[#07111F]">{report.title}</h3>
                      <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-[#667085]">{report.summary}</p>
                      <div className="mt-3 text-[12px] font-semibold text-[#98A2B3]">Query: {report.user_query}</div>
                    </div>
                    <span className="inline-flex h-9 w-fit shrink-0 items-center gap-2 rounded-[5px] border border-[#D9E1EA] bg-white px-3 text-[12px] font-black text-green">
                      Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      </section>
    </PageShell>
  );
}
