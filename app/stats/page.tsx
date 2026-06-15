import type { Metadata } from "next";

import { MobileStatsPage } from "@/components/mobile/stats/MobileStatsPage";
import { StatsPage } from "@/components/stats/StatsPage";

export const metadata: Metadata = {
  title: "Stats",
  description: "Explore World Cup team stats, rankings, trends, and exportable data views.",
};

export default function StatsRoute() {
  return (
    <>
      <MobileStatsPage />
      <div className="hidden md:block">
        <StatsPage />
      </div>
    </>
  );
}
