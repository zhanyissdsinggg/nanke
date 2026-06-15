"use client";

import { useEffect, useState } from "react";

import { MobileShell } from "../MobileShell";
import { emitSiteToast } from "@/components/ToastHost";
import { todayMatches } from "@/lib/mockData";
import { fetchSiteSnapshot } from "@/lib/apiClient";
import { MobileDateTabs } from "./MobileDateTabs";
import { MobileMatchCard } from "./MobileMatchCard";

const mobileMatchTrends = ["+5%", "+3%", "+4%", "+2%", "+2%"];

export function MobileMatchesPage() {
  const [matches, setMatches] = useState(todayMatches);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setMatches(snapshot.todayMatches);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  function handleDateSelect(label: string) {
    fetchSiteSnapshot()
      .then((snapshot) => {
        setMatches(snapshot.todayMatches);
        emitSiteToast(`${label} schedule loaded.`);
      })
      .catch(() => emitSiteToast("Could not load schedule."));
  }

  return (
    <MobileShell activeTab="matches" headerAction="calendar">
      <section className="px-[18px] pt-5">
        <h2 className="text-[34px] font-black leading-tight tracking-[-0.01em]">Matches</h2>
        <div className="mt-6">
          <MobileDateTabs onSelect={handleDateSelect} />
        </div>
        <div className="mt-9 space-y-4">
          {matches.map((match, index) => (
            <MobileMatchCard key={`${match.home.code}-${match.away.code}`} match={match} trend={mobileMatchTrends[index] ?? "+2%"} />
          ))}
        </div>
      </section>
    </MobileShell>
  );
}
