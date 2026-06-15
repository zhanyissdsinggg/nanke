"use client";

import { useEffect, useState } from "react";

import { MobileShell } from "../MobileShell";
import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { possessionLeaders, statOverviewCards, topScorers } from "@/lib/siteData";
import { fetchStats, fetchStatsExport, fetchStatsRanking, type StatsRankingResponse } from "@/lib/apiClient";
import { MobileStatCard } from "./MobileStatCard";
import { MobileStatsTabs } from "./MobileStatsTabs";
import { MobileTopTeamsCard } from "./MobileTopTeamsCard";
import { MobileGoalDistributionCard } from "./MobileGoalDistributionCard";
import { MobileTopScorersCard } from "./MobileTopScorersCard";

function MobileRankingDetail({ ranking }: { ranking: StatsRankingResponse | null }) {
  if (!ranking) {
    return null;
  }

  return (
    <div className="mt-4 rounded-[15px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.16em] text-green">Full Ranking</div>
          <h3 className="mt-1 text-[18px] font-black capitalize text-white">{ranking.kind.replaceAll("-", " ")}</h3>
        </div>
        <span className="rounded-[8px] bg-green/18 px-3 py-1.5 text-[12px] font-black text-green">{ranking.rows.length} rows</span>
      </div>
      <div className="mt-4 space-y-3">
        {ranking.rows.map((row, index) => {
          const entries = Object.entries(row).filter(([key]) => key !== "rank").slice(0, 3);
          return (
            <div key={`${ranking.kind}-${index}`} className="rounded-[12px] border border-white/[0.08] bg-white/[0.035] p-3">
              <div className="flex items-start gap-3">
                <span className="text-[15px] font-black text-green">#{String(row.rank ?? index + 1)}</span>
                <div className="grid min-w-0 flex-1 gap-2">
                  {entries.map(([key, value]) => (
                    <div key={key} className="grid grid-cols-[92px_1fr] gap-3 text-[12px]">
                      <span className="capitalize text-white/48">{key.replaceAll("_", " ")}</span>
                      <span className="min-w-0 truncate font-bold text-white/82">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MobileStatsPage() {
  const [cards, setCards] = useState(statOverviewCards);
  const [teams, setTeams] = useState(possessionLeaders);
  const [scorers, setScorers] = useState(topScorers);
  const [rankingDetail, setRankingDetail] = useState<StatsRankingResponse | null>(null);
  const [distribution, setDistribution] = useState([
    { label: "0-15", value: 0 },
    { label: "16-30", value: 0 },
    { label: "31-45+", value: 0 },
    { label: "46-60", value: 0 },
    { label: "61-75", value: 0 },
    { label: "76-90+", value: 0 },
  ]);

  useEffect(() => {
    let cancelled = false;

    fetchStats()
      .then((response) => {
        if (!cancelled) {
          setCards(response.overviewCards);
          setTeams(response.possessionLeaders);
          setScorers(response.topScorers);
          setDistribution(response.statsData.distribution.map(([label, value]) => ({ label: String(label), value: Number(value) })));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleExportData() {
    try {
      const exported = await fetchStatsExport();
      const blob = new Blob([JSON.stringify(exported.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "worldcup-stats-export.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      emitSiteToast("Stats export downloaded.");
    } catch {
      emitSiteToast("Stats export could not be loaded. Please try again.");
    }
  }

  function handleStatsTab(tab: string) {
    const kind = tab === "Players" ? "players" : tab === "Teams" ? "possession" : tab === "Advanced" ? "set-pieces" : "attacks";
    fetchStatsRanking(kind)
      .then((ranking) => {
        setRankingDetail(ranking);
        emitSiteToast(`${ranking.rows.length} ${ranking.kind} ranking rows loaded.`);
      })
      .catch(() => emitSiteToast("Could not load stats tab."));
  }

  return (
    <MobileShell activeTab="none" headerAction="export">
      <section className="px-[18px] pt-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-[34px] font-black leading-tight tracking-[-0.01em]">Stats</h2>
          <FeedbackButton
            message="Stats export downloaded."
            onClick={(event) => {
              event.preventDefault();
              void handleExportData();
            }}
            className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-white/[0.14] bg-[#071522] px-4 text-[14px] font-medium text-white"
          >
            Export Data
          </FeedbackButton>
        </div>
        <div className="mt-4">
          <MobileStatsTabs onSelect={handleStatsTab} />
        </div>
        <MobileRankingDetail ranking={rankingDetail} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          {cards.map((card) => (
            <MobileStatCard key={card.label} label={card.label} value={card.value} note={card.note} accent={card.label === "Yellow Cards" ? "yellow" : card.label === "Red Cards" ? "red" : "green"} />
          ))}
        </div>
        <div className="mt-4">
          <MobileTopTeamsCard teams={teams} />
        </div>
        <div className="mt-4">
          <MobileTopScorersCard scorers={scorers} />
        </div>
        <div className="mt-4 pb-1">
          <MobileGoalDistributionCard data={distribution} />
        </div>
      </section>
    </MobileShell>
  );
}
