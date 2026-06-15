"use client";

import { ArrowRight, BookOpen, Eye, Filter, Lock, ScrollText, Star, Trophy, Users } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { ReportPreviewDialog } from "@/components/ReportPreviewDialog";
import { emitSiteToast } from "@/components/ToastHost";
import { UnlockPredictionButton } from "@/components/UnlockPredictionButton";
import { fetchMatchReport, fetchProReports, fetchSiteSnapshot, mapSiteReportsToSecondaryReports, type MatchReportResponse } from "@/lib/apiClient";
import { proReports, secondaryAssets } from "@/lib/secondary/mockData";
import { Flag, PageShell, SecondaryButton, TrustFeatureStrip } from "@/components/secondary/SecondaryLayout";

function FeaturedReport({ onPreview, onCategory }: { onPreview: () => void; onCategory: (category: string) => void }) {
  return (
    <section
      className="mt-8 grid overflow-hidden rounded-[11px] bg-[#061523] text-white shadow-[0_24px_70px_rgba(3,18,32,0.18)] lg:grid-cols-[1fr_310px]"
      style={{ backgroundImage: `linear-gradient(180deg,rgba(4,15,27,0.78),rgba(4,15,27,0.96)),url('${secondaryAssets.hero}')`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="grid gap-7 px-6 py-7 lg:grid-cols-[1fr_220px] lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 text-[12px] font-black uppercase text-[#F2C56B]"><Star className="h-4 w-4" fill="currentColor" />Featured Report</span>
          <div className="mt-7 flex items-center gap-4">
            <Flag flagKey="argentina" size={72} />
            <span className="text-[18px] font-black">vs</span>
            <Flag flagKey="algeria" size={72} />
          </div>
          <h2 className="mt-6 max-w-[640px] text-[38px] font-black leading-[1.06] tracking-[-0.035em]">Argentina vs Algeria - Tactical Match Report</h2>
          <p className="mt-5 max-w-[640px] text-[15px] leading-[1.6] text-white/72">A sourced preview built for current match context, squad availability, and risk signals before the full professional report unlocks.</p>
          <div className="mt-7 grid max-w-[520px] grid-cols-3 gap-4 text-[13px]">
            <div><b className="block text-[22px]">26</b>Insights</div>
            <div><b className="block text-[22px]">18</b>Pages</div>
            <div className="text-green"><b className="block text-[14px] uppercase">Source Check</b>Pending until generated</div>
          </div>
        </div>
        <div className="rounded-[8px] border border-white/18 bg-[#061523]/68 p-5">
          <div className="text-right"><span className="rounded-[5px] border border-[#F2C56B]/60 px-3 py-1 text-[11px] font-bold uppercase text-[#F2C56B]">Premium</span></div>
          <Image src={secondaryAssets.reports.argentinaMexico} alt="Argentina vs Algeria tactical report" width={220} height={260} className="mt-4 h-[220px] w-full rounded-[6px] object-cover" />
          <UnlockPredictionButton
            label="Unlock Argentina vs Algeria tactical report"
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[5px] bg-[#F2C56B] text-[13px] font-black text-[#07111F] transition hover:bg-[#ffd57a]"
          >
            <Lock className="h-4 w-4" />Unlock Report
          </UnlockPredictionButton>
          <FeedbackButton message="Report preview loaded." onClick={(event) => { event.preventDefault(); onPreview(); }} className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[5px] border border-white/42 text-[13px] font-bold"><Eye className="h-4 w-4" />Preview Report</FeedbackButton>
        </div>
      </div>
      <aside className="border-t border-white/10 bg-[#061523]/60 p-6 lg:border-l lg:border-t-0">
        <h3 className="text-[18px] font-black">Browse by Category</h3>
        <div className="mt-5 space-y-3">
          {["Tactical|Deep tactical breakdowns|match", "Model Edge|Data-driven advantages|match", "Team Analysis|Team performance reports|team", "Set Piece|Set piece strategies & trends|tournament", "Tournament Outlook|Tournament previews & paths|tournament"].map((item) => {
            const [title, body, category] = item.split("|");
            return <FeedbackButton key={title} message={`${title} category loaded.`} onClick={(event) => { event.preventDefault(); onCategory(category); }} className="flex w-full items-center justify-between rounded-[7px] border border-white/12 bg-white/[0.035] px-4 py-3 text-left"><span><b className="block text-[13px]">{title}</b><span className="text-[11px] text-white/56">{body}</span></span><ArrowRight className="h-4 w-4" /></FeedbackButton>;
          })}
        </div>
      </aside>
    </section>
  );
}

function ReportCard({ report }: { report: (typeof proReports)[number] }) {
  return (
    <article className="overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-white shadow-[0_14px_34px_rgba(15,34,56,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(15,34,56,0.09)]">
      <div className="relative h-[210px] bg-[#061523]">
        <Image src={report.image} alt={report.title} fill sizes="360px" className="object-cover object-center" />
        <span className="absolute left-4 top-4 rounded-[5px] bg-green/80 px-2.5 py-1 text-[10px] font-black uppercase text-white">{report.badge}</span>
        <span className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#07111F]/76 text-[#F2C56B]"><Lock className="h-5 w-5" /></span>
      </div>
      <div className="p-5">
        <h3 className="min-h-[50px] text-[19px] font-black leading-[1.25]">{report.title}</h3>
        <span className="mt-3 inline-flex rounded-[4px] bg-green/10 px-2 py-1 text-[10px] font-black uppercase text-green">{report.type}</span>
        <div className="mt-5 grid grid-cols-[1fr_1fr_auto] items-center gap-3 border-t border-[#E5EAF0] pt-4 text-[11px] text-[#667085]">
          <span><b className="block text-[15px] text-[#07111F]">{report.insights}</b>Insights</span>
          <span><b className="block text-[15px] text-[#07111F]">{report.pages}</b>Pages</span>
          <UnlockPredictionButton
            label={`Unlock report for ${report.title}`}
            className="inline-flex min-h-7 items-center gap-1 font-bold text-[#D9A441] transition hover:text-[#B8861E]"
          >
            <Lock className="h-4 w-4" />Unlock
          </UnlockPredictionButton>
        </div>
      </div>
    </article>
  );
}

export function ProReportsPage() {
  const [reports, setReports] = useState(proReports);
  const [reportPreview, setReportPreview] = useState<MatchReportResponse | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setReports(mapSiteReportsToSecondaryReports(snapshot.proReports));
        }
      })
      .catch(() => {
        // Keep the existing report grid visible while the API is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function applyReportRecords(records: Array<Record<string, unknown>>) {
    setReports(records.map((report) => ({
      title: String(report.title ?? "Untitled Report"),
      type: String(report.type ?? report.subtitle ?? "REPORT").toUpperCase(),
      badge: String(report.badge ?? "NEW").toUpperCase(),
      insights: Number(report.insights ?? 0),
      pages: Number(report.pages ?? 0),
      image: String(report.cover ?? secondaryAssets.reports.argentinaMexico),
      flags: [],
    })) as typeof proReports);
  }

  function handlePreviewReport() {
    fetchMatchReport("argentina-vs-algeria")
      .then((report) => {
        setReportPreview(report);
        emitSiteToast("Report preview opened.");
      })
      .catch(() => emitSiteToast("Could not load report preview."));
  }

  function handleLoadReports(category = "all", sort = "relevant") {
    fetchProReports(category, sort)
      .then((response) => {
        applyReportRecords(response.reports);
        document.getElementById("report-library")?.scrollIntoView({ behavior: "smooth", block: "start" });
        emitSiteToast(`${response.reports.length} reports loaded.`);
      })
      .catch(() => emitSiteToast("Could not load reports."));
  }

  return (
    <PageShell activePath="/pro-reports" current="Pro Reports" title="Pro Reports" subtitle="Premium match analysis, tactical breakdowns, and source-checked tournament intelligence" action={<SecondaryButton message="Report library loaded." onClick={(event) => { event.preventDefault(); handleLoadReports(); }}><BookOpen className="h-4 w-4" />Browse All Reports</SecondaryButton>}>
      <FeaturedReport onPreview={handlePreviewReport} onCategory={handleLoadReports} />
      <div id="report-library" className="mt-8 scroll-mt-6 flex flex-col gap-3 rounded-[8px] border border-[#E5EAF0] bg-white p-4 shadow-[0_14px_34px_rgba(15,34,56,0.04)] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-6 text-[13px] font-bold">
          {["All Reports", "Match Reports", "Team Reports", "Tournament Reports"].map((tab, index) => <FeedbackButton key={tab} message={`${tab} loaded.`} onClick={(event) => { event.preventDefault(); handleLoadReports(tab === "Team Reports" ? "team" : tab === "Tournament Reports" ? "tournament" : tab === "Match Reports" ? "match" : "all"); }} className={`${index === 0 ? "border-b-2 border-green text-green" : "text-[#667085]"} pb-3`}>{tab}</FeedbackButton>)}
        </div>
        <div className="flex gap-2">
          <FeedbackButton message="Report sort loaded." onClick={(event) => { event.preventDefault(); handleLoadReports("all", "pages"); }} className="h-9 rounded-[5px] border border-[#E5EAF0] px-4 text-[12px] font-bold">Most Relevant</FeedbackButton>
          <FeedbackButton message="Report filters loaded." onClick={(event) => { event.preventDefault(); handleLoadReports("team"); }} aria-label="Filter reports" className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#E5EAF0]"><Filter className="h-4 w-4" /></FeedbackButton>
        </div>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {reports.map((report) => <ReportCard key={report.title} report={report} />)}
      </div>
      <section className="mt-8 rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
        <h2 className="text-[20px] font-black">What&apos;s included</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {["Tactical Angles|Detailed breakdowns of formations, pressing schemes, and positional play.", "Source-Checked Models|Model outputs are shown only after current sources and GPT analysis are available.", "Risk Factors|Identify vulnerabilities, transitions, and situational risk areas.", "Momentum Indicators|Track momentum shifts and key moments that change matches."].map((item) => {
            const [title, body] = item.split("|");
            return <div key={title} className="rounded-[7px] border border-[#E5EAF0] p-5"><ScrollText className="h-8 w-8 text-[#07111F]" /><h3 className="mt-4 font-black">{title}</h3><p className="mt-2 text-[12px] leading-[1.5] text-[#667085]">{body}</p></div>;
          })}
        </div>
      </section>
      <section className="mt-8 grid gap-6 rounded-[8px] bg-[#061523] p-6 text-white md:grid-cols-[1fr_2fr_auto] md:items-center">
        <div><h2 className="text-[18px] font-black">Built for source-checked match research.</h2><p className="mt-2 text-[13px] leading-[1.5] text-white/62">Pro reports organize current match context, source notes, risk factors, and the GPT-generated read after unlock.</p></div>
        <div className="grid gap-4 sm:grid-cols-3">
          {["Source Intake|Current web context|Required before output", "GPT Review|Structured match read|Generated on request", "Report Unlock|Full source notes|Paid access"].map((item) => {
            const [name, role, exp] = item.split("|");
            return <div key={name} className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/12 font-black">{name[0]}</span><span><b className="block">{name}</b><span className="text-[11px] text-white/62">{role}<br />{exp}</span></span></div>;
          })}
        </div>
        <div className="rounded-[7px] border border-white/12 p-4 text-center"><b className="block text-[28px] text-[#F2C56B]">GPT</b><span className="text-[12px]">Source workflow</span></div>
      </section>
      <TrustFeatureStrip />
      <ReportPreviewDialog report={reportPreview} onClose={() => setReportPreview(null)} />
    </PageShell>
  );
}
