"use client";

import { useEffect, useState } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { MobileShell } from "../MobileShell";
import { liveMatches } from "@/lib/mockData";
import { fetchSiteSnapshot } from "@/lib/apiClient";
import { MobileLiveMatchCard } from "./MobileLiveMatchCard";
import { emitSiteToast } from "@/components/ToastHost";

type LiveFilter = "all" | "group" | "knockout";

const liveFilters: Array<{ key: LiveFilter; label: string }> = [
  { key: "all", label: "All Live" },
  { key: "group", label: "Group Stage" },
  { key: "knockout", label: "Knockout" },
];

export function MobileLivePage() {
  const [matches, setMatches] = useState(liveMatches);
  const [activeFilter, setActiveFilter] = useState<LiveFilter>("all");

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setMatches(snapshot.liveMatches);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  function applyFilter(nextFilter: LiveFilter, nextMatches: typeof liveMatches) {
    if (nextFilter === "group") {
      return nextMatches.filter((match) => match.group.toLowerCase().includes("group"));
    }

    if (nextFilter === "knockout") {
      return nextMatches.filter((match) => !match.group.toLowerCase().includes("group"));
    }

    return nextMatches;
  }

  function handleFilter(nextFilter: LiveFilter) {
    setActiveFilter(nextFilter);
    fetchSiteSnapshot()
      .then((snapshot) => {
        const nextMatches = applyFilter(nextFilter, snapshot.liveMatches as typeof liveMatches);
        setMatches(nextMatches);
        emitSiteToast(`${nextMatches.length} live matches shown.`);
      })
      .catch(() => emitSiteToast("Could not load live filter."));
  }

  return (
    <MobileShell activeTab="live" headerAction="bell">
      <section className="px-[18px] pt-5">
        <div className="flex items-center gap-3">
          <h2 className="text-[34px] font-black leading-tight tracking-[-0.01em]">Live Matches</h2>
          <span className="rounded-[8px] bg-green/18 px-3 py-2 text-[14px] font-bold leading-none text-green">Source Check</span>
        </div>
        <p className="mt-3 text-[14px] text-white/62">Verified live source status and match-intelligence readiness</p>

        <div className="mt-6 flex gap-8 text-[16px]">
          {liveFilters.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <FeedbackButton
                key={filter.key}
                message={`${filter.label} filter selected.`}
                onClick={(event) => {
                  event.preventDefault();
                  handleFilter(filter.key);
                }}
                className={`${isActive ? "border-green font-bold text-green" : "border-transparent font-medium text-white/50"} border-b-[3px] pb-3`}
              >
                {filter.label}
              </FeedbackButton>
            );
          })}
        </div>

        <div className="mt-4 space-y-4">
          {matches.length > 0 ? matches.map((match) => (
            <MobileLiveMatchCard key={`${match.home.code}-${match.away.code}`} match={match} />
          )) : (
            <div className="rounded-[15px] border border-white/[0.10] bg-[#071522]/92 p-5 text-[13px] leading-6 text-white/64">
              No live matches are currently available for this filter.
            </div>
          )}
        </div>
      </section>
    </MobileShell>
  );
}
