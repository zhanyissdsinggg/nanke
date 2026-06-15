"use client";

import { ArrowRight, Brain, CheckCircle2, Database, Eye, FileText, Lock, RadioTower, RefreshCw, Search, ShieldCheck, Target, Trophy, Zap } from "lucide-react";
import Link from "next/link";

import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { fetchAboutFeatureDetail } from "@/lib/apiClient";
import { secondaryAssets } from "@/lib/secondary/mockData";
import { PageShell, SecondaryButton, TrustFeatureStrip } from "@/components/secondary/SecondaryLayout";

function detailSlug(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function handleFeatureDetail(title: string) {
  try {
    const detail = await fetchAboutFeatureDetail(detailSlug(title));
    emitSiteToast(`${detail.title}: ${detail.summary}`);
  } catch {
    emitSiteToast("Feature detail could not be loaded. Please try again.");
  }
}

function MissionCard() {
  return (
    <section
      className="rounded-[11px] bg-[#061523] p-8 text-white shadow-[0_24px_70px_rgba(3,18,32,0.18)]"
      style={{ backgroundImage: `linear-gradient(180deg,rgba(4,15,27,0.78),rgba(4,15,27,0.96)),url('${secondaryAssets.hero}')`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-green/14 text-green"><Target className="h-5 w-5" /></span>
        <h2 className="text-[20px] font-black">Our Mission</h2>
      </div>
      <p className="mt-5 max-w-[620px] text-[15px] font-medium leading-[1.65] text-white/82">To make world-class football intelligence accessible to everyone through technology, transparency, and trust.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {[["Checked", "Sources", Search], ["On request", "Predictions", Database], ["Locked", "Reports", ShieldCheck], ["Visible", "Limits", RadioTower]].map(([value, label, Icon]) => {
          const TypedIcon = Icon as typeof Database;
          return <div key={label as string} className="border-white/14 p-4 sm:border-l"><TypedIcon className="mb-3 h-7 w-7 text-white/72" /><b className="block text-[30px]">{value as string}</b><span className="text-[13px] text-white/72">{label as string}</span></div>;
        })}
      </div>
    </section>
  );
}

function FeatureGrid({ title, items }: { title: string; items: Array<[string, string, typeof Brain]> }) {
  return (
    <section className="mt-8">
      <h2 className="text-[24px] font-black">{title}</h2>
      <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {items.map(([itemTitle, body, Icon]) => (
          <article key={itemTitle} className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] bg-green/10 text-green"><Icon className="h-6 w-6" /></span>
            <h3 className="mt-5 text-[18px] font-black leading-[1.25]">{itemTitle}</h3>
            <p className="mt-3 text-[13px] leading-[1.6] text-[#667085]">{body}</p>
            <FeedbackButton
              message={`${itemTitle} detail loaded.`}
              onClick={(event) => {
                event.preventDefault();
                void handleFeatureDetail(itemTitle);
              }}
              className="mt-5 inline-flex min-h-7 items-center gap-2 text-[12px] font-bold text-green"
            >
              Learn more <ArrowRight className="h-4 w-4" />
            </FeedbackButton>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutPage() {
  return (
    <PageShell activePath="/about" current="About" title="About Us" subtitle="Source-checked football intelligence">
      <div className="mt-10 grid gap-8 xl:grid-cols-[0.9fr_1.1fr] xl:items-center">
        <section>
          <h2 className="max-w-[720px] text-[42px] font-black leading-[1.12] tracking-[-0.04em]">Built for fans, analysts, and smarter match decisions.</h2>
          <p className="mt-6 max-w-[680px] text-[16px] leading-[1.75] text-[#667085]">World Cup Match Intelligence combines current match data, GPT source review, and clear report structure to surface useful match context. Whether you&apos;re tracking live action or planning ahead, the product keeps uncertainty visible.</p>
          <div className="mt-6 space-y-3 text-[14px] font-medium text-[#344054]">
            {["Real-time match context and in-game momentum", "GPT-powered predictions with transparent source notes", "Unlocked reports keep recommendations separate from free previews"].map((item) => <div key={item} className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-green" />{item}</div>)}
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/live/brazil-vs-sweden" className="inline-flex h-11 items-center rounded-[5px] bg-green px-5 text-[13px] font-bold text-white">Explore Live Center</Link>
            <Link href="/pro-reports" className="inline-flex h-11 items-center gap-2 px-4 text-[13px] font-bold text-[#344054]">View Pro Reports <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
        <MissionCard />
      </div>

      <FeatureGrid title="What we do" items={[
        ["AI-Powered Predictions", "The sourced prediction flow reviews form, tactics, squad news, and current context before showing any recommendation.", Brain],
        ["Live Match Intelligence", "Real-time stats, momentum shifts, key events, and contextual insights as the game unfolds.", RadioTower],
        ["Pro Reports", "In-depth previews, tactical notes, and GPT-generated report sections after source review.", FileText],
        ["Trusted Data Infrastructure", "Data pipelines and validation steps keep source status visible before reports unlock.", ShieldCheck],
      ]} />

      <FeatureGrid title="Why it matters" items={[
        ["Smarter Match Discovery", "Find relevant matches based on source status, form context, and storylines that matter.", Search],
        ["Faster In-Game Context", "Understand momentum swings and key events as they happen in real time.", Zap],
        ["Better Research Context", "Use sourced notes to support match research, content planning, and tactical reading.", Target],
        ["Structured Report Depth", "Move from a free preview into a sourced report with clearer risk notes and recommendation context.", Trophy],
      ]} />

      <section className="mt-8">
        <h2 className="text-[24px] font-black">Built on trusted football data and modern machine intelligence</h2>
        <div className="mt-5 grid gap-0 overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-white shadow-[0_14px_34px_rgba(15,34,56,0.04)] md:grid-cols-3 xl:grid-cols-6">
          {["Official data partner", "Cloud infrastructure built for scale", "AI/ML tools and secure processing", "Data processing and validation", "Machine learning frameworks", "Security & privacy best practices"].map((item) => <div key={item} className="border-[#E5EAF0] p-5 text-center text-[13px] font-bold text-[#344054] md:border-l">{item}</div>)}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[24px] font-black">How the platform works</h2>
        <div className="mt-5 grid gap-5 rounded-[8px] border border-[#E5EAF0] bg-white p-6 shadow-[0_14px_34px_rgba(15,34,56,0.04)] md:grid-cols-4">
          {["Select Match|Choose any World Cup match or explore curated fixtures.", "Verify Data|The backend checks available match and source context.", "Run GPT Review|The sourced flow asks GPT to summarize verified context and limits.", "Unlock Report|Get the full recommendation, risk notes, sources, and report structure."].map((item, index) => {
            const [title, body] = item.split("|");
            return <div key={title} className="text-center"><span className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-green text-[13px] font-black text-white">{index + 1}</span><Database className="mx-auto mt-5 h-8 w-8 text-green" /><h3 className="mt-4 font-black">{title}</h3><p className="mt-2 text-[12px] leading-[1.5] text-[#667085]">{body}</p></div>;
          })}
        </div>
      </section>

      <section className="mt-8 rounded-[8px] border border-[#E5EAF0] bg-white shadow-[0_14px_34px_rgba(15,34,56,0.04)]">
        <h2 className="p-5 text-[20px] font-black">Our principles</h2>
        {[
          ["Privacy First", "We respect your privacy. Your data is secure, never sold, and used solely to improve your experience.", Lock],
          ["Built for Clarity", "We focus on clear, actionable insights, no noise, no clutter, just what matters.", Eye],
          ["Not Betting Focused", "We provide intelligence, not gambling. Our platform is designed for analysis, education, and informed decisions.", ShieldCheck],
          ["Continuous Updates", "Data and report flows are updated to keep current source status visible.", RefreshCw],
        ].map(([title, body, Icon]) => {
          const TypedIcon = Icon as typeof Lock;
          return <div key={title as string} className="grid grid-cols-[42px_180px_1fr_auto] items-center gap-4 border-t border-[#E5EAF0] px-5 py-4 text-[13px] max-[720px]:grid-cols-[32px_1fr]"><TypedIcon className="h-5 w-5 text-green" /><b>{title as string}</b><span className="text-[#667085] max-[720px]:col-span-2">{body as string}</span><span>⌄</span></div>;
        })}
      </section>

      <TrustFeatureStrip />
    </PageShell>
  );
}
