import { BadgeCheck, BrainCircuit, RadioTower, ShieldCheck } from "lucide-react";

import { aboutFeatures } from "@/lib/siteData";
import { MobileShell } from "../MobileShell";
import { MobileAboutFeatureItem } from "./MobileAboutFeatureItem";
import { MobileMissionCard } from "./MobileMissionCard";
import { MobileWorkflowTimeline } from "./MobileWorkflowTimeline";

const icons = [BrainCircuit, BadgeCheck, RadioTower, ShieldCheck];

export function MobileAboutPage() {
  return (
    <MobileShell activeTab="none" headerAction="menu">
      <section className="min-w-0 px-[18px] pt-5">
        <h2 className="text-[34px] font-black leading-tight tracking-[-0.01em] text-white">About Us</h2>
        <p className="mt-2 text-[14px] text-white/68">Source-checked football intelligence</p>

        <h2 className="mt-5 max-w-[330px] text-[26px] font-black leading-[1.16] tracking-[-0.02em] text-white">
          Built for fans, analysts, and smarter match decisions.
        </h2>
        <p className="mt-4 max-w-[340px] text-[13px] leading-[1.55] text-white/66">
          World Cup Match Intelligence combines current match data, GPT source review, and clear report structure to surface useful match context while keeping uncertainty visible.
        </p>

        <div className="mt-5">
          <MobileMissionCard />
        </div>

        <div className="mt-4 space-y-3.5">
          {aboutFeatures.map((feature, index) => (
            <MobileAboutFeatureItem key={feature.title} title={feature.title} body={feature.body} Icon={icons[index] ?? BrainCircuit} />
          ))}
        </div>

        <div className="mt-5 pb-2">
          <MobileWorkflowTimeline />
        </div>
      </section>
    </MobileShell>
  );
}
