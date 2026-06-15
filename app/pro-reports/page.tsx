import type { Metadata } from "next";

import { MobileReportsPage } from "@/components/mobile/reports/MobileReportsPage";
import { ProReportsPage } from "@/components/pro-reports/ProReportsPage";

export const metadata: Metadata = {
  title: "Pro Reports",
  description: "Browse premium World Cup match reports, tactical analysis, and tournament intelligence.",
};

export default function ProReportsRoute() {
  return (
    <>
      <MobileReportsPage />
      <div className="hidden md:block">
        <ProReportsPage />
      </div>
    </>
  );
}
