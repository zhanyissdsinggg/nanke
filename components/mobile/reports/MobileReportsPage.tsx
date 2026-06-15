"use client";

import { useEffect, useState } from "react";

import { MobileShell } from "../MobileShell";
import { proReports } from "@/lib/mockData";
import { fetchSiteSnapshot } from "@/lib/apiClient";
import { MobileReportListCard } from "./MobileReportListCard";

export function MobileReportsPage() {
  const [reports, setReports] = useState(proReports);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setReports(snapshot.proReports);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <MobileShell activeTab="reports" headerAction="search" showMoreTab>
      <section className="min-w-0 px-[18px] pt-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[34px] font-black leading-tight tracking-[-0.01em]">Pro Reports</h2>
            <p className="mt-3 max-w-[220px] text-[14px] leading-[1.45] text-white/62">Source-checked reports unlocked after GPT review</p>
          </div>
          <a href="/pro-reports" className="mt-2 text-[15px] font-bold text-green">View All</a>
        </div>
        <div className="mobile-app-scroll -mx-[18px] mt-6 flex gap-2 overflow-x-auto px-[18px] text-center text-[11px] leading-none">
          <span className="shrink-0 rounded-[999px] border border-green bg-[#071522] px-3.5 py-2.5 font-bold text-green">All Reports</span>
          <span className="shrink-0 rounded-[999px] border border-white/[0.10] bg-[#071522] px-3.5 py-2.5 text-white/74">Match Reports</span>
          <span className="shrink-0 rounded-[999px] border border-white/[0.10] bg-[#071522] px-3.5 py-2.5 text-white/74">Team Reports</span>
          <span className="shrink-0 rounded-[999px] border border-white/[0.10] bg-[#071522] px-3.5 py-2.5 text-white/74">Tournament Reports</span>
        </div>
        <div className="mt-5 space-y-4">
          {reports.map((report) => (
            <MobileReportListCard key={report.title} report={report} />
          ))}
        </div>
      </section>
    </MobileShell>
  );
}
