"use client";

import { Activity, Download, Goal, Square, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { fetchStats, fetchStatsExport, fetchStatsRanking, type StatsRankingResponse } from "@/lib/apiClient";
import { secondaryAssets, statsData } from "@/lib/secondary/mockData";
import { Flag, PageShell, SecondaryButton, TrustFeatureStrip } from "@/components/secondary/SecondaryLayout";

function MiniSpark({ tone = "green" }: { tone?: "green" | "yellow" | "red" }) {
  const color = tone === "green" ? "#16C784" : tone === "yellow" ? "#F9B400" : "#EF4444";
  return (
    <svg viewBox="0 0 160 32" className="mt-4 h-8 w-full" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points="0,22 10,19 20,23 30,21 40,12 50,24 60,22 70,17 80,21 90,9 100,13 110,24 120,18 130,20 140,16 150,21 160,18" />
    </svg>
  );
}

type StatsData = typeof statsData;

const initialOverviewCards = [
  ["Total Goals", "Pending", "Awaiting verified source feed", "green"],
  ["Avg Goals / Match", "--", "Shown after source sync", "green"],
  ["Matches Played", "Pending", "Fixture feed required", "green"],
  ["Yellow Cards", "--", "Discipline feed pending", "yellow"],
  ["Red Cards", "--", "Discipline feed pending", "red"],
] as Array<[string, string, string, string]>;

function RankingCard({ data, onViewRanking }: { data: StatsData; onViewRanking: (kind: string) => void }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <div className="mb-5 flex items-center justify-between"><h2 className="text-[20px] font-black">Possession Source Check</h2><FeedbackButton message="Full possession source check loaded." onClick={(event) => { event.preventDefault(); onViewRanking("possession"); }} className="inline-flex min-h-7 items-center text-[12px] font-bold text-green">View Source Status →</FeedbackButton></div>
      <div className="space-y-5">
        {data.possession.map(([team, flag, value], index) => (
          <div key={team as string} className="grid min-w-0 grid-cols-[22px_minmax(92px,130px)_minmax(54px,1fr)_50px] items-center gap-2 text-[13px] sm:grid-cols-[24px_150px_1fr_58px] sm:gap-3">
            <span>{index + 1}</span>
            <span className="flex items-center gap-2 font-bold"><Flag flagKey={flag as keyof typeof secondaryAssets.flags} size={24} />{team}</span>
            <span className="h-2 rounded-full bg-[#E5EAF0]"><span className="block h-full rounded-full bg-green" style={{ width: `${value as number}%` }} /></span>
            <b className="text-right">{value}%</b>
          </div>
        ))}
      </div>
    </section>
  );
}

function GoalScorers({ data, onViewRanking }: { data: StatsData; onViewRanking: (kind: string) => void }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <div className="mb-5 flex items-center justify-between"><h2 className="text-[20px] font-black">Scorer Source Check</h2><FeedbackButton message="Full player source check loaded." onClick={(event) => { event.preventDefault(); onViewRanking("players"); }} className="inline-flex min-h-7 items-center text-[12px] font-bold text-green">View Player Status →</FeedbackButton></div>
      <div className="space-y-4">
        {data.scorers.map(([player, team, flag, goals, shots, xg], index) => (
          <div key={player as string} className="grid grid-cols-[24px_1fr_100px_42px_54px_48px] items-center gap-3 text-[13px] max-[720px]:grid-cols-[24px_1fr_42px]">
            <span>{index + 1}</span>
            <b>{player}</b>
            <span className="flex items-center gap-2 text-[#667085] max-[720px]:hidden"><Flag flagKey={flag as keyof typeof secondaryAssets.flags} size={20} />{team}</span>
            <b>{goals}</b>
            <span className="max-[720px]:hidden">{shots}</span>
            <span className="max-[720px]:hidden">{xg}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function DistributionChart({ data }: { data: StatsData }) {
  const max = 26;
  return (
    <section className="min-w-0 overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <h2 className="text-[20px] font-black">Goal Distribution Source Check</h2>
      <div className="mt-8 flex h-[210px] items-end gap-4 border-b border-l border-[#E5EAF0] pl-5">
        {data.distribution.map(([label, value]) => (
          <div key={label as string} className="flex flex-1 flex-col items-center">
            <b className="mb-2 text-[13px]">{value}</b>
            <span className="w-full max-w-[80px] rounded-t-[5px] bg-gradient-to-t from-green/20 to-green/70" style={{ height: `${((value as number) / max) * 170}px` }} />
            <span className="mt-3 text-[12px] font-bold">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function SimpleTable({ title, rows, onViewRanking }: { title: string; rows: Array<Array<string | number>>; onViewRanking: (kind: string) => void }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <div className="mb-5 flex items-center justify-between"><h2 className="text-[20px] font-black">{title}</h2><FeedbackButton message="Full rankings loaded." onClick={(event) => { event.preventDefault(); onViewRanking(title === "Set Piece Efficiency" ? "set-pieces" : "attacks"); }} className="inline-flex min-h-7 items-center text-[12px] font-bold text-green">View Full Ranking →</FeedbackButton></div>
      <div className="space-y-4 text-[13px]">
        {rows.map((row, index) => (
          <div key={`${title}-${row[0]}`} className="grid min-w-0 grid-cols-[20px_minmax(90px,1fr)_42px_48px_52px] items-center gap-2 sm:grid-cols-[24px_1fr_52px_62px_68px] sm:gap-3">
            <span>{index + 1}</span>
            <span className="flex items-center gap-2 font-bold"><Flag flagKey={row[1] as keyof typeof secondaryAssets.flags} size={22} />{row[0]}</span>
            <b>{row[2]}</b>
            <span>{row[3]}</span>
            <span className="flex items-center gap-2"><b>{row[4]}</b><span className="h-1.5 flex-1 rounded-full bg-green" /></span>
          </div>
        ))}
      </div>
    </section>
  );
}

function TeamComparison() {
  const rows = [
    ["Avg Possession", "--", "--"],
    ["Pass Accuracy", "--", "--"],
    ["Shots per Match", "--", "--"],
    ["Shots on Target per Match", "--", "--"],
    ["Goals per Match", "--", "--"],
    ["Defensive Actions per Match", "--", "--"],
  ];
  return (
    <section className="mt-8 rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <h2 className="text-[20px] font-black">Team Comparison Snapshot</h2>
      <div className="mt-5 grid gap-6 md:grid-cols-[1fr_auto_1fr] md:items-start">
        <div className="text-center"><Flag flagKey="brazil" size={48} /><div className="mt-2 font-bold">Brazil</div></div>
        <div className="font-black">vs</div>
        <div className="text-center"><Flag flagKey="sweden" size={48} /><div className="mt-2 font-bold">Sweden</div></div>
      </div>
      <div className="mt-6 space-y-4">
        {rows.map(([label, left, right]) => (
          <div key={label} className="grid grid-cols-[70px_1fr_180px_1fr_70px] items-center gap-4 text-[12px] max-[760px]:grid-cols-[62px_1fr_62px]">
            <b>{left}</b>
            <span className="h-2 rounded-full bg-[#E5EAF0] max-[760px]:hidden"><span className="block h-full rounded-full bg-green" style={{ width: "84%" }} /></span>
            <span className="text-center font-medium text-[#667085]">{label}</span>
            <span className="h-2 rounded-full bg-[#E5EAF0] max-[760px]:hidden"><span className="block h-full w-[60%] rounded-full bg-[#AAB4C0]" /></span>
            <b className="text-right">{right}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatsRankingPanel({ ranking }: { ranking: StatsRankingResponse | null }) {
  if (!ranking) {
    return null;
  }

  return (
    <section className="mt-6 rounded-[8px] border border-[#D7E3EF] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-black uppercase tracking-[0.16em] text-green">Full Ranking</div>
          <h2 className="mt-1 text-[20px] font-black capitalize">{ranking.kind.replaceAll("-", " ")}</h2>
        </div>
        <span className="rounded-[5px] bg-green/10 px-3 py-2 text-[11px] font-black uppercase text-green">{ranking.rows.length} rows</span>
      </div>
      <div className="grid gap-2">
        {ranking.rows.map((row, index) => {
          const entries = Object.entries(row).filter(([key]) => key !== "rank");
          return (
            <div key={`${ranking.kind}-${index}`} className="grid gap-3 rounded-[6px] border border-[#E0E7EF] bg-[#F8FBFE] p-4 text-[12px] sm:grid-cols-[48px_1fr]">
              <div className="text-[16px] font-black text-green">#{String(row.rank ?? index + 1)}</div>
              <div className="grid gap-2 sm:grid-cols-3">
                {entries.map(([key, value]) => (
                  <div key={key}>
                    <div className="font-black capitalize text-[#07111F]">{key.replaceAll("_", " ")}</div>
                    <div className="mt-1 font-semibold text-[#64748B]">{String(value)}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function StatsPage() {
  const [data, setData] = useState<StatsData>(statsData);
  const [overviewCards, setOverviewCards] = useState(initialOverviewCards);
  const [rankingDetail, setRankingDetail] = useState<StatsRankingResponse | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchStats()
      .then((response) => {
        if (!cancelled) {
          setData(response.statsData);
          setOverviewCards(
            response.overviewCards.map((card) => [card.label, card.value, card.note, card.accent] as [string, string, string, string])
          );
        }
      })
      .catch(() => {
        // Keep static tournament stats visible while the API is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleViewRanking(kind: string) {
    fetchStatsRanking(kind)
      .then((ranking) => {
        setRankingDetail(ranking);
        emitSiteToast(`${ranking.rows.length} ${ranking.kind} ranking rows loaded.`);
      })
      .catch(() => emitSiteToast("Could not load full rankings."));
  }

  function handleExportData() {
    fetchStatsExport()
      .then((exported) => {
        const blob = new Blob([JSON.stringify(exported.data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "world-cup-stats-export.json";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        emitSiteToast(`Stats export downloaded as ${exported.format.toUpperCase()}.`);
      })
      .catch(() => emitSiteToast("Could not export stats data."));
  }

  return (
    <PageShell activePath="/stats" current="Stats" title="Stats" badge="Tournament Data" subtitle="Team, player, and match metrics across the World Cup" action={<SecondaryButton message="Stats export loaded." onClick={(event) => { event.preventDefault(); handleExportData(); }}><Download className="h-4 w-4" />Export Data</SecondaryButton>}>
      <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
        {overviewCards.map(([label, value, note, tone]) => (
          <div key={label} className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
            <div className="flex items-start gap-4">
              <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] ${tone === "red" ? "bg-[#EF4444]/10 text-[#EF4444]" : tone === "yellow" ? "bg-[#F9B400]/12 text-[#E59F00]" : "bg-green/12 text-green"}`}>
                {tone === "red" ? <Square className="h-6 w-6" /> : tone === "yellow" ? <Square className="h-6 w-6" /> : label === "Total Goals" ? <Goal className="h-6 w-6" /> : <Activity className="h-6 w-6" />}
              </span>
              <div>
                <div className="text-[13px] font-black">{label}</div>
                <div className="mt-2 text-[30px] font-black leading-none tracking-[-0.035em]">{value}</div>
                <div className="mt-2 text-[11px] font-medium text-[#667085]">{note}</div>
              </div>
            </div>
            <MiniSpark tone={tone as "green" | "yellow" | "red"} />
          </div>
        ))}
      </div>
      <div className="mt-8 flex gap-8 overflow-x-auto border-b border-[#DDE7F0] text-[13px] font-bold">
        {["Overview", "Teams", "Players", "Matches", "Advanced"].map((tab, index) => <FeedbackButton key={tab} message={`${tab} stats loaded.`} onClick={(event) => { event.preventDefault(); handleViewRanking(tab === "Players" ? "players" : tab === "Teams" ? "possession" : "attacks"); }} className={`${index === 0 ? "border-b-2 border-green text-[#07111F]" : "text-[#667085]"} pb-4`}>{tab}</FeedbackButton>)}
      </div>
      <StatsRankingPanel ranking={rankingDetail} />
      <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-2">
        <RankingCard data={data} onViewRanking={handleViewRanking} />
        <GoalScorers data={data} onViewRanking={handleViewRanking} />
        <DistributionChart data={data} />
        <SimpleTable title="Set Piece Efficiency" rows={data.setPieces} onViewRanking={handleViewRanking} />
        <SimpleTable title="Attack Source Check" rows={[["Argentina", "argentina", "Pending", "--", "Pending"], ["France", "france", "Pending", "--", "Pending"], ["Spain", "spain", "Pending", "--", "Pending"], ["Brazil", "brazil", "Pending", "--", "Pending"], ["Portugal", "portugal", "Pending", "--", "Pending"]]} onViewRanking={handleViewRanking} />
        <section className="min-w-0 overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
          <h2 className="text-[20px] font-black">Tournament Source Status</h2>
          <div className="mt-5 space-y-5">
            {["Goal totals pending|Verified tournament totals will appear after the stats source feed is connected.", "Timing splits pending|Minute-by-minute goal distribution stays hidden until sourced.", "Player rankings pending|Scorer tables require a verified current feed.", "Discipline data pending|Card trends are not estimated locally."].map((item) => {
              const [title, body] = item.split("|");
              return <div key={title} className="flex gap-4"><span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green/10 text-green"><Trophy className="h-5 w-5" /></span><span><b>{title}</b><p className="mt-1 text-[12px] text-[#667085]">{body}</p></span></div>;
            })}
          </div>
        </section>
      </div>
      <TeamComparison />
      <TrustFeatureStrip />
    </PageShell>
  );
}
