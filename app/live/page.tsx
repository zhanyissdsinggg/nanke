"use client";

import { Filter, MapPin } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { LiveMomentum } from "@/components/LiveMomentum";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TeamFlagPng } from "@/components/TeamFlagPng";
import { MobileLivePage } from "@/components/mobile/live/MobileLivePage";
import { fetchSiteSnapshot } from "@/lib/apiClient";
import { liveMatches, liveStageTabs, routeFooterColumns, routeNavigationItems, socialAssetIcons } from "@/lib/siteData";

function scoreDisplay(match: { homeScore: number; awayScore: number }) {
  return match.homeScore === 0 && match.awayScore === 0 ? "--" : `${match.homeScore} - ${match.awayScore}`;
}

function StatTrack({ label, left, right }: { label: string; left: number; right: number }) {
  const total = Math.max(left + right, 1);
  const width = Math.round((left / total) * 100);
  const leftLabel = left === 0 && right === 0 ? "--" : String(left);
  const rightLabel = left === 0 && right === 0 ? "--" : String(right);

  return (
    <div className="grid grid-cols-[30px_1fr_30px] items-center gap-2 sm:grid-cols-[32px_1fr_28px]">
      <span className="text-right text-[10.5px] font-semibold text-white">{leftLabel}</span>
      <div>
        <div className="mb-0.5 text-center text-[7.5px] uppercase tracking-[0.1em] text-white/[0.34]">{label}</div>
        <div className="relative h-[4px] rounded-full bg-white/10">
          <div className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-green via-green to-[#d1e75b]" style={{ width: `${width}%` }} />
          <div className="absolute right-0 top-0 h-full rounded-full bg-white/[0.14]" style={{ width: `${100 - width}%` }} />
        </div>
      </div>
      <span className="text-[10.5px] font-semibold text-white">{rightLabel}</span>
    </div>
  );
}

function LiveRow({ match }: { match: (typeof liveMatches)[number] }) {
  return (
    <article className="grid min-h-[98px] min-w-0 items-center gap-4 rounded-[8px] border border-white/[0.065] bg-[#071522] px-4 py-4 shadow-[0_14px_30px_rgba(0,0,0,0.22)] lg:grid-cols-[70px_minmax(350px,430px)_minmax(260px,300px)_230px_92px] lg:justify-between">
      <div className="flex items-center justify-between gap-3 lg:block">
        <div>
          <div className="text-[20px] font-semibold leading-none text-green">{match.minute}</div>
          <div className="mt-1 text-[8px] uppercase tracking-[0.14em] text-green/70">Live</div>
        </div>
        <div className="text-[10px] text-white/[0.58] lg:mt-1.5">{match.group}</div>
      </div>

      <div className="hidden min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 sm:grid sm:gap-3">
        <div className="flex min-w-0 flex-col items-center gap-1 sm:flex-row sm:gap-2.5">
          <TeamFlagPng code={match.home.code} sizeClass="h-[31px] w-[31px] sm:h-[34px] sm:w-[34px]" />
          <span className="text-[13px] font-semibold sm:text-[14.5px]">{match.home.code}</span>
        </div>
        <div className="min-w-[82px] text-center sm:min-w-[108px]">
          <div className="text-[26px] font-semibold leading-none tracking-[-0.015em] sm:text-[30px]">
            {scoreDisplay(match)}
          </div>
          <div className="mt-1.5 inline-flex max-w-[132px] items-center justify-center gap-1.5 text-[9.5px] leading-[1.25] text-white/60 sm:max-w-none sm:text-[10px]">
            <MapPin className="h-3 w-3" />
            <span className="truncate sm:whitespace-nowrap">{match.venue}</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-center gap-1 sm:flex-row sm:justify-end sm:gap-2.5">
          <TeamFlagPng code={match.away.code} sizeClass="h-[31px] w-[31px] sm:h-[34px] sm:w-[34px]" />
          <span className="text-[13px] font-semibold sm:text-[14.5px]">{match.away.code}</span>
        </div>
      </div>

      <div className="min-w-0 sm:hidden">
        <div className="text-center">
          <div className="text-[30px] font-semibold leading-none tracking-[-0.015em]">
            {scoreDisplay(match)}
          </div>
          <div className="mt-1.5 inline-flex max-w-full items-center justify-center gap-1.5 text-[9.5px] leading-[1.25] text-white/60">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{match.venue}</span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-white/[0.055] pt-3 min-[390px]:grid-cols-2">
          <div className="flex min-w-0 items-center justify-center gap-2 rounded-[6px] border border-white/[0.055] bg-white/[0.025] px-3 py-2">
            <TeamFlagPng code={match.home.code} sizeClass="h-[30px] w-[30px]" />
            <span className="text-[13px] font-semibold">{match.home.code}</span>
          </div>
          <div className="flex min-w-0 items-center justify-center gap-2 rounded-[6px] border border-white/[0.055] bg-white/[0.025] px-3 py-2">
            <TeamFlagPng code={match.away.code} sizeClass="h-[30px] w-[30px]" />
            <span className="text-[13px] font-semibold">{match.away.code}</span>
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-[7px] border border-white/[0.055] bg-white/[0.025] p-2.5">
        <LiveMomentum match={match} compact />
      </div>

      <div className="min-w-0 space-y-1.5">
        <StatTrack label="Possession" left={match.possession[0]} right={match.possession[1]} />
        <StatTrack label="Shots" left={match.shots[0]} right={match.shots[1]} />
        <StatTrack label="On Target" left={match.onTarget[0]} right={match.onTarget[1]} />
      </div>

      <div className="flex justify-end">
        <Link href="/live/brazil-vs-sweden" className="inline-flex h-[34px] w-full items-center justify-center rounded-[5px] border border-green px-3 text-[10.5px] font-semibold text-white transition hover:bg-green/10 sm:w-auto">
          Live Center
        </Link>
      </div>
    </article>
  );
}

export default function LivePage() {
  const [matches, setMatches] = useState(liveMatches);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setMatches(snapshot.liveMatches);
        }
      })
      .catch(() => {
        // Keep static live cards visible while the API is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleReloadLiveMatches() {
    fetchSiteSnapshot()
      .then((snapshot) => {
        setMatches(snapshot.liveMatches);
        emitSiteToast(`${snapshot.liveMatches.length} live matches loaded.`);
      })
      .catch(() => emitSiteToast("Could not load live filters."));
  }

  return (
    <>
    <MobileLivePage />
    <main className="site-dark-shell hidden md:block">
      <SiteHeader activePath="/live" navigationItems={routeNavigationItems} />

      <section className="page-container pb-6 pt-4 lg:min-h-[calc(100vh-56px)]">
        <div className="mx-auto max-w-[1280px]">
          <PageHero title="Live Matches" subtitle="Verified live source status and match-intelligence readiness" badge="Source Check" />

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {liveStageTabs.map((tab, index) => (
                <FeedbackButton key={tab} message={`${tab} filter selected.`} onClick={(event) => { event.preventDefault(); handleReloadLiveMatches(); }} className={`dark-tab ${index === 0 ? "dark-tab-active" : ""}`}>
                  {tab}
                </FeedbackButton>
              ))}
            </div>

            <FeedbackButton message="Live match filters loaded." onClick={(event) => { event.preventDefault(); handleReloadLiveMatches(); }} className="table-chip">
              <Filter className="mr-2 h-3.5 w-3.5" />
              Filter
            </FeedbackButton>
          </div>

          <div className="space-y-2.5">
            {matches.map((match) => (
              <LiveRow key={`${match.home.code}-${match.away.code}`} match={match} />
            ))}
          </div>
        </div>
      </section>

      <SiteFooter columns={routeFooterColumns} socialIcons={socialAssetIcons} />
    </main>
    </>
  );
}
