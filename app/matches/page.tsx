"use client";

import { Filter } from "lucide-react";
import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { ReportPreviewDialog } from "@/components/ReportPreviewDialog";
import { emitSiteToast } from "@/components/ToastHost";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TeamFlagPng } from "@/components/TeamFlagPng";
import { MobileMatchesPage } from "@/components/mobile/matches/MobileMatchesPage";
import { matchDateTabs, routeFooterColumns, routeNavigationItems, socialAssetIcons, todayMatches } from "@/lib/siteData";
import { fetchMatchReport, fetchSiteSnapshot, type MatchReportResponse } from "@/lib/apiClient";

function ConfidenceBadge({ value }: { value: number }) {
  const hasValue = value > 0;

  return (
    <span
      className="relative inline-flex h-[30px] w-[30px] items-center justify-center rounded-full text-[9.5px] font-semibold text-white"
      style={{ background: hasValue ? `conic-gradient(#16C784 ${value * 3.6}deg, rgba(255,255,255,0.1) 0deg)` : "rgba(255,255,255,0.1)" }}
    >
      <span className="absolute inset-[3px] rounded-full bg-[#071522]" />
      <span className="relative">{hasValue ? `${value}%` : "--"}</span>
    </span>
  );
}

function MatchMobileCard({ match, onPreview }: { match: (typeof todayMatches)[number]; onPreview: (match: (typeof todayMatches)[number]) => void }) {
  const watchScoreDisplay = match.watchScore > 0 ? match.watchScore : "--";

  return (
    <article className="rounded-[8px] border border-white/[0.065] bg-[#071522] p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.2)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/[0.44]">Time</div>
          <div className="mt-1 text-[16px] font-semibold leading-none text-white">{match.time}</div>
        </div>
        <ConfidenceBadge value={match.confidence} />
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-3">
        <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
          <TeamFlagPng code={match.home.code} sizeClass="h-[34px] w-[34px]" />
          <span className="text-[13px] font-semibold text-white">{match.home.code}</span>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">vs</span>
        <div className="flex min-w-0 flex-col items-center gap-1.5 text-center">
          <TeamFlagPng code={match.away.code} sizeClass="h-[34px] w-[34px]" />
          <span className="text-[13px] font-semibold text-white">{match.away.code}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/[0.055] pt-3 text-[10.5px]">
        <div>
          <div className="text-white/[0.42]">Group</div>
          <div className="mt-1 font-semibold text-white">{match.group}</div>
        </div>
        <div>
          <div className="text-white/[0.42]">Watch Score</div>
          <div className="mt-1 font-semibold text-green">{watchScoreDisplay}</div>
        </div>
        <div className="col-span-2">
          <div className="text-white/[0.42]">Venue</div>
          <div className="mt-1 leading-[1.35] text-white/70">{match.venue}</div>
        </div>
      </div>

      <FeedbackButton message={`${match.home.code} vs ${match.away.code} preview opened.`} onClick={(event) => { event.preventDefault(); onPreview(match); }} className="mt-3 h-[34px] w-full rounded-[5px] border border-white/[0.08] bg-white/[0.04] px-3 text-[10.5px] font-semibold text-white transition hover:bg-white/[0.08]">
        Match Preview
      </FeedbackButton>
    </article>
  );
}

export default function MatchesPage() {
  const [matches, setMatches] = useState(todayMatches);
  const [reportPreview, setReportPreview] = useState<MatchReportResponse | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setMatches(snapshot.todayMatches);
        }
      })
      .catch(() => {
        // Keep static schedule continuity while the API is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function reportSlug(match: (typeof todayMatches)[number]) {
    return `${match.home.name}-vs-${match.away.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function handlePreview(match: (typeof todayMatches)[number]) {
    fetchMatchReport(reportSlug(match))
      .then((report) => {
        setReportPreview(report);
        emitSiteToast("Match preview opened.");
      })
      .catch(() => emitSiteToast("Could not load match preview."));
  }

  function handleReloadSchedule() {
    fetchSiteSnapshot()
      .then((snapshot) => {
        setMatches(snapshot.todayMatches);
        emitSiteToast(`${snapshot.todayMatches.length} matches loaded.`);
      })
      .catch(() => emitSiteToast("Could not load match filters."));
  }

  return (
    <>
    <MobileMatchesPage />
    <main className="site-dark-shell hidden md:block">
      <SiteHeader activePath="/matches" navigationItems={routeNavigationItems} />

      <section className="page-container pb-6 pt-4 lg:min-h-[calc(100vh-56px)]">
        <div className="mx-auto max-w-[1280px]">
          <PageHero title="Matches" subtitle="Full schedule and match information" badge="5 Matches Today" />

          <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3">
            <div className="grid max-w-full grid-cols-3 gap-2">
              {matchDateTabs.map((tab) => (
                <FeedbackButton
                  key={tab.label}
                  message={`${tab.label} schedule selected.`}
                  onClick={(event) => { event.preventDefault(); handleReloadSchedule(); }}
                  className={`min-w-0 rounded-[6px] border px-2.5 py-2 text-left text-[10.5px] font-semibold leading-none transition ${
                    tab.active
                      ? "border-green bg-green/10 text-white"
                      : "border-transparent bg-transparent text-white/[0.58] hover:text-white"
                  }`}
                >
                  <span className="block">{tab.label}</span>
                  {tab.sublabel ? <span className="mt-1.5 block text-[9.5px] font-medium text-white/[0.42]">{tab.sublabel}</span> : null}
                </FeedbackButton>
              ))}
            </div>

            <FeedbackButton message="Match filters loaded." onClick={(event) => { event.preventDefault(); handleReloadSchedule(); }} className="table-chip">
              <Filter className="mr-2 h-3.5 w-3.5" />
              Filters
            </FeedbackButton>
          </div>

          <div className="grid gap-3 md:hidden">
            {matches.map((match) => (
              <MatchMobileCard key={`${match.home.code}-${match.away.code}`} match={match} onPreview={handlePreview} />
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-[8px] border border-white/[0.065] bg-[#071522] shadow-[0_16px_36px_rgba(0,0,0,0.22)] md:block">
            <table className="w-full min-w-[940px] border-collapse">
            <thead className="bg-[#0a1825] text-left text-[9px] font-semibold text-white/[0.46]">
              <tr>
                <th className="w-[112px] px-4 py-2.5">Time</th>
                <th className="w-[238px] px-4 py-2.5">Match</th>
                <th className="w-[106px] px-4 py-2.5">Group</th>
                <th className="w-[220px] px-4 py-2.5">Venue</th>
                <th className="w-[126px] px-4 py-2.5">AI Confidence</th>
                <th className="w-[112px] px-4 py-2.5">Watch Score</th>
                <th className="w-[128px] px-4 py-2.5">Action</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((match) => {
                const watchScoreDisplay = match.watchScore > 0 ? match.watchScore : "--";

                return (
                <tr key={`${match.home.code}-${match.away.code}`} className="border-t border-white/[0.055] text-[12px] text-white/[0.82]">
                  <td className="px-4 py-4 font-semibold text-white">{match.time}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2.5">
                      <TeamFlagPng code={match.home.code} sizeClass="h-5 w-5" />
                      <span className="font-semibold text-white">{match.home.code}</span>
                      <span className="text-[10px] text-white/40">vs</span>
                      <TeamFlagPng code={match.away.code} sizeClass="h-5 w-5" />
                      <span className="font-semibold text-white">{match.away.code}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">{match.group}</td>
                  <td className="px-4 py-4 text-white/70">{match.venue}</td>
                  <td className="px-4 py-4">
                    <ConfidenceBadge value={match.confidence} />
                  </td>
                  <td className="px-4 py-4 text-[12.5px] font-semibold text-white">{watchScoreDisplay}</td>
                  <td className="px-4 py-4">
                    <FeedbackButton message={`${match.home.code} vs ${match.away.code} preview opened.`} onClick={(event) => { event.preventDefault(); handlePreview(match); }} className="h-[30px] rounded-[5px] border border-white/[0.08] bg-white/[0.04] px-3 text-[10.5px] font-semibold text-white transition hover:bg-white/[0.08]">
                      Match Preview
                    </FeedbackButton>
                  </td>
                </tr>
                );
              })}
            </tbody>
            </table>
          </div>
        </div>
      </section>

      <SiteFooter columns={routeFooterColumns} socialIcons={socialAssetIcons} />
      <ReportPreviewDialog report={reportPreview} onClose={() => setReportPreview(null)} />
    </main>
    </>
  );
}
