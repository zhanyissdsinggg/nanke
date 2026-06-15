import type { Metadata } from "next";

import { AboutPage } from "@/components/about/AboutPage";
import { MobileAboutPage } from "@/components/mobile/about/MobileAboutPage";

export const metadata: Metadata = {
  title: "About",
  description: "Learn how World Cup Match Intelligence combines sourced data, AI analysis, and premium football reports.",
};

export default function AboutRoute() {
  return (
    <>
      <MobileAboutPage />
      <div className="hidden md:block">
        <AboutPage />
      </div>
    </>
  );
}
