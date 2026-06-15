"use client";

import { Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { fetchLiveAnalysis, fetchLiveCenter, fetchLiveHeatMap, fetchLiveTeamShape, fetchLiveTimeline } from "@/lib/apiClient";
import { liveCenterAI, liveCenterMatch, liveCenterTimeline, relatedLiveMatches } from "@/lib/live-center/mockData";
import { LiveCenterFooter } from "./LiveCenterFooter";
import { LiveCenterHeader } from "./LiveCenterHeader";
import { LiveHeroPanel } from "./LiveHeroPanel";
import { LiveAIInsights } from "./LiveAIInsights";
import { MatchTimeline } from "./MatchTimeline";
import { PlayerTeamInsights } from "./PlayerTeamInsights";
import { RelatedLiveMatches } from "./RelatedLiveMatches";
import { TrustFeatureStrip } from "./TrustFeatureStrip";

type HeatMapDetail = {
  type: "heat-map";
  title: string;
  payload: {
    player?: { name?: string; team?: string; position?: string; score?: number };
    zones?: Array<{ zone?: string; touches?: number; intensity?: number }>;
  };
};

type TeamShapeDetail = {
  type: "team-shape";
  title: string;
  payload: {
    team?: { code?: string; name?: string };
    formation?: string;
    compactnessScore?: number;
    lines?: Array<{ line?: string; averageDepth?: number; width?: number }>;
  };
};

type AnalysisDetail = {
  type: "analysis";
  title: string;
  payload: {
    sections?: Array<{ heading?: string; body?: string }>;
  };
};

type TimelineDetail = {
  type: "timeline";
  title: string;
  payload: {
    events?: Array<{ minute?: string; title?: string; detail?: string }>;
  };
};

type LiveDetail = HeatMapDetail | TeamShapeDetail | AnalysisDetail | TimelineDetail;

function DetailMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[6px] border border-[#E0E7EF] bg-[#F8FBFE] px-4 py-3">
      <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B]">{label}</div>
      <div className="mt-1 text-[16px] font-black text-[#071522]">{value}</div>
    </div>
  );
}

function LiveDetailPanel({ detail, isLoading }: { detail: LiveDetail | null; isLoading: boolean }) {
  if (isLoading) {
    return (
      <section className="rounded-[8px] border border-[#D7E3EF] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.06)]">
        <div className="h-4 w-44 animate-pulse rounded bg-[#DDE7F0]" />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <span key={item} className="h-16 animate-pulse rounded-[6px] bg-[#EEF4FA]" />
          ))}
        </div>
      </section>
    );
  }

  if (!detail) {
    return null;
  }

  return (
    <section className="rounded-[8px] border border-[#D7E3EF] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.06)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-black uppercase tracking-[0.16em] text-green">Loaded Detail</div>
          <h2 className="mt-1 text-[20px] font-bold text-[#071522]">{detail.title}</h2>
        </div>
        <span className="rounded-[5px] bg-green/10 px-3 py-2 text-[11px] font-black uppercase text-green">Backend data</span>
      </div>

      {detail.type === "heat-map" ? (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          <div className="grid gap-3">
            <DetailMetric label="Player" value={detail.payload.player?.name ?? "Player"} />
            <DetailMetric label="Role" value={detail.payload.player?.position ?? "Tracked role"} />
            <DetailMetric label="Influence score" value={String(detail.payload.player?.score ?? "--")} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {(detail.payload.zones ?? []).map((zone) => (
              <div key={zone.zone} className="rounded-[6px] border border-[#E0E7EF] bg-[#F8FBFE] p-4">
                <div className="text-[13px] font-bold capitalize text-[#071522]">{String(zone.zone ?? "Zone").replaceAll("-", " ")}</div>
                <div className="mt-3 h-2 rounded-full bg-[#DDE7F0]">
                  <div className="h-full rounded-full bg-green" style={{ width: `${Math.max(0, Math.min(100, Number(zone.intensity ?? 0)))}%` }} />
                </div>
                <div className="mt-2 text-[12px] font-semibold text-[#64748B]">{zone.touches ?? 0} touches · {zone.intensity ?? 0}% intensity</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {detail.type === "team-shape" ? (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          <div className="grid gap-3">
            <DetailMetric label="Team" value={detail.payload.team?.name ?? detail.payload.team?.code ?? "Team"} />
            <DetailMetric label="Formation" value={detail.payload.formation ?? "Shape"} />
            <DetailMetric label="Compactness" value={String(detail.payload.compactnessScore ?? "--")} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(detail.payload.lines ?? []).map((line) => (
              <div key={line.line} className="rounded-[6px] border border-[#E0E7EF] bg-[#F8FBFE] p-4">
                <div className="text-[13px] font-bold capitalize text-[#071522]">{line.line ?? "Line"}</div>
                <div className="mt-3 text-[12px] font-semibold text-[#64748B]">Average depth {line.averageDepth ?? "--"}</div>
                <div className="mt-1 text-[12px] font-semibold text-[#64748B]">Width {line.width ?? "--"}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {detail.type === "analysis" ? (
        <div className="grid gap-3 md:grid-cols-3">
          {(detail.payload.sections ?? []).map((section) => (
            <article key={section.heading} className="rounded-[6px] border border-[#E0E7EF] bg-[#F8FBFE] p-4">
              <h3 className="text-[13px] font-bold text-[#071522]">{section.heading ?? "Analysis"}</h3>
              <p className="mt-2 text-[12px] leading-5 text-[#64748B]">{section.body ?? ""}</p>
            </article>
          ))}
        </div>
      ) : null}

      {detail.type === "timeline" ? (
        <div className="grid gap-2">
          {(detail.payload.events ?? []).map((event) => (
            <div key={`${event.minute}-${event.title}`} className="grid gap-3 rounded-[6px] border border-[#E0E7EF] bg-[#F8FBFE] p-4 sm:grid-cols-[64px_1fr]">
              <div className="text-[13px] font-black text-green">{event.minute ?? "--"}</div>
              <div>
                <div className="text-[13px] font-bold text-[#071522]">{event.title ?? "Match event"}</div>
                <p className="mt-1 text-[12px] leading-5 text-[#64748B]">{event.detail ?? ""}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function LiveCenterPage() {
  const [match, setMatch] = useState(liveCenterMatch);
  const [timeline, setTimeline] = useState(liveCenterTimeline);
  const [ai, setAi] = useState(liveCenterAI);
  const [related, setRelated] = useState(relatedLiveMatches);
  const [liveDetail, setLiveDetail] = useState<LiveDetail | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchLiveCenter("brazil-vs-sweden")
      .then((response) => {
        if (!cancelled) {
          setMatch(response.match as typeof liveCenterMatch);
          setTimeline(response.timeline as typeof liveCenterTimeline);
          setAi(response.ai as typeof liveCenterAI);
          setRelated(response.relatedLiveMatches as typeof relatedLiveMatches);
        }
      })
      .catch(() => {
        // Keep the current live-center render stable if the API is offline.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleShareMatch() {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "/live/brazil-vs-sweden";
    if (typeof navigator !== "undefined" && navigator.share) {
      void navigator.share({ title: "Brazil vs Sweden Live Center", url: shareUrl }).catch(() => undefined);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl).then(() => emitSiteToast("Match link copied."));
      return;
    }
    emitSiteToast("Share link is ready.");
  }

  function handleViewHeatMap() {
    setIsDetailLoading(true);
    fetchLiveHeatMap("brazil-vs-sweden")
      .then((payload) => {
        setLiveDetail({ type: "heat-map", title: `${String((payload.player as { name?: string })?.name ?? "Player")} Heat Map`, payload: payload as HeatMapDetail["payload"] });
        emitSiteToast("Player heat map loaded.");
      })
      .catch(() => emitSiteToast("Could not load player heat map."))
      .finally(() => setIsDetailLoading(false));
  }

  function handleViewTeamShape() {
    setIsDetailLoading(true);
    fetchLiveTeamShape("brazil-vs-sweden")
      .then((payload) => {
        setLiveDetail({ type: "team-shape", title: `${String((payload.team as { name?: string })?.name ?? "Team")} Team Shape`, payload: payload as TeamShapeDetail["payload"] });
        emitSiteToast("Team shape loaded.");
      })
      .catch(() => emitSiteToast("Could not load team shape."))
      .finally(() => setIsDetailLoading(false));
  }

  function handleViewFullAnalysis() {
    setIsDetailLoading(true);
    fetchLiveAnalysis("brazil-vs-sweden")
      .then((payload) => {
        setLiveDetail({ type: "analysis", title: String(payload.title ?? "Full AI Analysis"), payload: payload as AnalysisDetail["payload"] });
        emitSiteToast("Full AI analysis loaded.");
      })
      .catch(() => emitSiteToast("Could not load full AI analysis."))
      .finally(() => setIsDetailLoading(false));
  }

  function handleViewFullTimeline() {
    setIsDetailLoading(true);
    fetchLiveTimeline("brazil-vs-sweden")
      .then((payload) => {
        setLiveDetail({ type: "timeline", title: "Full Match Timeline", payload: payload as TimelineDetail["payload"] });
        emitSiteToast(`${Array.isArray(payload.events) ? payload.events.length : 0} timeline events loaded.`);
      })
      .catch(() => emitSiteToast("Could not load full timeline."))
      .finally(() => setIsDetailLoading(false));
  }

  return (
    <main className="min-h-screen bg-[#F6F9FC] text-[#071522]">
      <LiveCenterHeader />
      <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[#64748B]">
          <Link href="/" className="inline-flex min-h-6 items-center hover:text-[#071522]">Home</Link>
          <span>/</span>
          <Link href="/live" className="inline-flex min-h-6 items-center hover:text-[#071522]">Live</Link>
          <span>/</span>
          <span className="font-semibold text-green">Brazil vs Sweden</span>
        </div>

        <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[36px] font-black leading-tight tracking-[-0.035em] text-[#071522] sm:text-[42px]">Live Center</h1>
              <span className="rounded-[5px] bg-green px-3 py-2 text-[12px] font-black uppercase text-white">Source Check</span>
            </div>
            <p className="mt-2 text-[15px] font-medium text-[#64748B]">Live source status, match-intelligence readiness, and sourced AI insights</p>
          </div>
          <FeedbackButton message="Share match." onClick={(event) => { event.preventDefault(); handleShareMatch(); }} className="inline-flex h-10 w-fit items-center gap-2 rounded-[5px] border border-[#DDE7F0] bg-white px-4 text-[12px] font-semibold text-[#334155] shadow-[0_10px_24px_rgba(9,30,54,0.06)] transition hover:bg-[#F8FBFE]">
            <Share2 className="h-4 w-4" />
            Share Match
          </FeedbackButton>
        </div>

        <div className="mt-5">
          <LiveHeroPanel match={match} />
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <MatchTimeline timeline={timeline} onViewFullTimeline={handleViewFullTimeline} />
          <LiveAIInsights ai={ai} onViewFullAnalysis={handleViewFullAnalysis} />
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <PlayerTeamInsights onViewHeatMap={handleViewHeatMap} onViewTeamShape={handleViewTeamShape} />
          <RelatedLiveMatches matches={related} />
        </div>

        <div className="mt-6">
          <LiveDetailPanel detail={liveDetail} isLoading={isDetailLoading} />
        </div>

        <div className="mt-8">
          <TrustFeatureStrip />
        </div>
      </div>
      <LiveCenterFooter />
    </main>
  );
}
