"use client";

import { useEffect, useState } from "react";

import { MobileShell } from "../MobileShell";
import { MobileHero } from "./MobileHero";
import { MobileMatchPreviewCard } from "./MobileMatchPreviewCard";
import { featuredMatch, todayMatches } from "@/lib/mockData";
import { fetchSiteSnapshot } from "@/lib/apiClient";

export function MobileHomePage() {
  const [match, setMatch] = useState(featuredMatch);
  const [matches, setMatches] = useState(todayMatches);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setMatch(snapshot.featuredMatch);
          setMatches(snapshot.todayMatches);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <MobileShell activeTab="home" headerAction="bell">
      <MobileHero featuredMatch={match} />
      <section className="px-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[15px] font-semibold uppercase">Today&apos;s Matches</div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-green/15 px-2 py-1 text-[11px] font-semibold text-green">{matches.length}</span>
            <a href="/matches" className="inline-flex min-h-6 items-center text-[11px] font-semibold text-green">View All</a>
          </div>
        </div>
        <div className="space-y-3">
          {matches.slice(0, 3).map((match) => (
            <MobileMatchPreviewCard key={`${match.home.code}-${match.away.code}`} match={match} />
          ))}
        </div>
      </section>
    </MobileShell>
  );
}
