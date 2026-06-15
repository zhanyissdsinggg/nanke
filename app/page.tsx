"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Lock, Radio } from "lucide-react";

import { ActionModal } from "@/components/ActionModal";
import { EmbeddedAuthModal } from "@/components/auth/EmbeddedAuthModal";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { LiveMatchCard } from "@/components/LiveMatchCard";
import { LiveMomentum } from "@/components/LiveMomentum";
import { PredictionBoard } from "@/components/PredictionBoard";
import { ProReportCard } from "@/components/ProReportCard";
import { TodayMatchCard } from "@/components/TodayMatchCard";
import { TrustedDataStrip } from "@/components/TrustedDataStrip";
import { MobileHomePage } from "@/components/mobile/home/MobileHomePage";
import { fetchSiteSnapshot, loginWithPassword, registerWithPassword, type SiteSnapshotResponse } from "@/lib/apiClient";
import type {
  FeaturedMatch,
  LiveMatch,
  PredictionRow,
  ProReport,
  TodayMatch,
} from "@/lib/mockData";
import {
  featuredMatch,
  footerColumns,
  heroStats,
  liveMatches,
  navigationItems,
  predictionRows,
  proReports,
  todayMatches,
  trustedBrands,
} from "@/lib/mockData";

const initialHomeData: SiteSnapshotResponse = {
  navigationItems,
  heroStats,
  featuredMatch,
  todayMatches,
  liveMatches,
  predictionRows,
  proReports,
  trustedBrands,
};

type HeaderAction = {
  label: string;
  href?: string;
  onClick?: () => void;
};

type ModalState =
  | { type: "auth"; mode: "login" | "signup" }
  | { type: "schedule" }
  | { type: "live-list" }
  | { type: "methodology" }
  | { type: "report-list" }
  | { type: "today"; match: TodayMatch }
  | { type: "live"; match: LiveMatch }
  | { type: "featured-report"; match: FeaturedMatch }
  | { type: "prediction-report"; row: PredictionRow }
  | { type: "pro-report"; report: ProReport }
  | { type: "info"; infoKey: string };

const infoPanels: Record<
  string,
  {
    eyebrow: string;
    title: string;
    description: string;
    bullets: string[];
    ctaLabel?: string;
    ctaHref?: string;
  }
> = {
  about: {
    eyebrow: "Company",
    title: "About World Cup Match Intelligence",
    description:
      "A premium match intelligence experience built around schedules, source checks, GPT-generated reads and locked reports.",
    bullets: [
      "Structured for fast pre-match scanning and report-first analysis.",
      "Focused on real match data instead of chat-style interaction.",
      "Designed to surface the most watchable games and highest-signal reports first.",
    ],
    ctaLabel: "Jump to Pro Reports",
    ctaHref: "#pro-reports",
  },
  methodology: {
    eyebrow: "Methodology",
    title: "How the prediction layer works",
    description:
      "The board keeps signals pending until current sources and GPT review can support a clear match read.",
    bullets: [
      "Confidence is hidden until the source check is complete.",
      "Watch Score stays pending when current data is unavailable.",
      "Goal Potential and Upset Risk are context signals, not guaranteed outcomes.",
    ],
    ctaLabel: "Open Prediction Board",
    ctaHref: "#prediction-board",
  },
  careers: {
    eyebrow: "Company",
    title: "Careers",
    description: "We are building compact, data-dense sports products for serious fans and premium subscribers.",
    bullets: [
      "Product design with strong editorial and data visualization instincts.",
      "Frontend engineering for dashboard-grade sports interfaces.",
      "Match analysis and editorial reporting roles are planned around tournament windows.",
    ],
  },
  news: {
    eyebrow: "Company",
    title: "Newsroom",
    description: "Editorial updates, report releases and product notes are bundled into the premium report workflow.",
    bullets: [
      "Major match reports publish around key fixtures.",
      "Live intelligence modules are refreshed as match states change.",
      "Tournament briefings package the highest-signal watch list for the day.",
    ],
    ctaLabel: "View All Reports",
    ctaHref: "#pro-reports",
  },
  help: {
    eyebrow: "Support",
    title: "Help Center",
    description: "Support is organized around match access, locked reports, account entry and data interpretation.",
    bullets: [
      "Prediction metrics are explained directly inside the board and report views.",
      "Locked reports clearly show insights, page count and premium access state.",
      "Account access requests can be started from the Log In or Sign Up controls.",
    ],
  },
  contact: {
    eyebrow: "Support",
    title: "Contact Support",
    description: "Need help with access or report availability? Reach the support desk through the premium access workflow.",
    bullets: [
      "Response routing prioritizes access, billing and report unlock requests.",
      "Match-specific questions are directed to the analysis team.",
      "Live issue triage focuses on critical schedule and report visibility problems.",
    ],
    ctaLabel: "Open Sign Up",
    ctaHref: "#top",
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    description: "Predictions and reports are provided as informational analysis products, not guaranteed outcomes.",
    bullets: [
      "Access tiers govern visibility into locked and unlocked report content.",
      "Live data and probabilities may update as new signals arrive.",
      "Use of the product must follow all local laws and platform policies.",
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    description: "Account access, report usage and on-site interactions should be handled with minimum necessary data collection.",
    bullets: [
      "User-facing flows should avoid exposing unnecessary personal information.",
      "Sensitive activity is kept out of public report and prediction surfaces.",
      "Security and session handling remain aligned with premium access controls.",
    ],
  },
  disclaimer: {
    eyebrow: "Legal",
    title: "Disclaimer",
    description: "The product is built for informational sports analysis and viewing decisions.",
    bullets: [
      "No prediction is guaranteed.",
      "Live momentum and win probability can change rapidly.",
      "This experience does not promote or condone gambling behavior.",
    ],
  },
  cookies: {
    eyebrow: "Legal",
    title: "Cookie Policy",
    description: "Core session and performance cookies support account entry, premium access and interface reliability.",
    bullets: [
      "Essential cookies keep the site usable across locked and unlocked states.",
      "Performance signals help stabilize live views and content delivery.",
      "Preference cookies can preserve reading and access-state continuity.",
    ],
  },
  responsible: {
    eyebrow: "Legal",
    title: "Responsible Use",
    description: "Reports and probabilities should be read as analysis inputs, not as a substitute for judgment.",
    bullets: [
      "Confidence and watchability are context tools, not certainties.",
      "Premium reports are designed for informed viewing and tactical reading.",
      "Users should make measured decisions and avoid overreliance on one signal.",
    ],
  },
};

function SectionHeader({
  title,
  subtitle,
  action,
  subtitleClassName,
}: {
  title: string;
  subtitle?: string;
  action?: HeaderAction;
  subtitleClassName?: string;
}) {
  return (
    <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5 md:mb-1">
      <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-[1rem] font-semibold uppercase tracking-[0] text-ink md:text-[1.08rem]">
          {title}
        </h2>
        {subtitle ? (
          <span className={`text-[10.5px] leading-none md:text-[11px] ${subtitleClassName ?? "text-muted"}`}>
            {subtitle}
          </span>
        ) : null}
      </div>
      {action?.href ? (
        <a
          href={action.href}
          className="inline-flex shrink-0 items-center gap-2 self-end text-[12.5px] font-semibold text-[#155EEF] transition hover:text-[#1248bb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF] focus-visible:ring-offset-2 md:text-[13px]"
        >
          {action.label}
          {action.label === "How It Works" ? <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-current text-[10px]">i</span> : <ArrowRight className="h-4 w-4" />}
        </a>
      ) : action?.onClick ? (
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-2 self-end text-[12.5px] font-semibold text-[#155EEF] transition hover:text-[#1248bb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF] focus-visible:ring-offset-2 md:text-[13px]"
          onClick={action.onClick}
        >
          {action.label}
          {action.label === "How It Works" ? <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-current text-[10px]">i</span> : <ArrowRight className="h-4 w-4" />}
        </button>
      ) : null}
    </div>
  );
}

function MetricTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[16px] border border-white/10 bg-white/5 px-4 py-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/[0.48]">{label}</div>
      <div className="mt-2 text-[1.25rem] font-semibold text-white">{value}</div>
    </div>
  );
}

function predictionPercent(value: number, locked = false) {
  return locked || value <= 0 ? "--" : `${value}%`;
}

function predictionValue(value: number | string, locked = false) {
  return locked || value === 0 ? "--" : value;
}

function liveScoreDisplay(match: { homeScore: number; awayScore: number }) {
  return match.homeScore === 0 && match.awayScore === 0 ? "--" : `${match.homeScore} - ${match.awayScore}`;
}

function liveStatDisplay(values: [number, number], suffix = "") {
  return values[0] === 0 && values[1] === 0 ? "--" : `${values[0]}${suffix}`;
}

function RailShell({
  railRef,
  children,
}: {
  railRef: RefObject<HTMLDivElement>;
  children: ReactNode;
}) {
  const scrollRail = (direction: "left" | "right") => {
    const rail = railRef.current;
    if (!rail) {
      return;
    }

    const firstCard = rail.querySelector<HTMLElement>("[data-rail-card='true']");
    const step = firstCard ? firstCard.offsetWidth + 20 : 320;
    rail.scrollBy({ left: direction === "left" ? -step : step, behavior: "smooth" });
  };

  return (
    <div className="rail-wrapper">
      <button type="button" aria-label="Scroll left" className="rail-arrow rail-arrow-left" onClick={() => scrollRail("left")}>
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div ref={railRef} className="rail-shell">
        {children}
      </div>

      <button type="button" aria-label="Scroll right" className="rail-arrow rail-arrow-right" onClick={() => scrollRail("right")}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

export default function Home() {
  const [activeModal, setActiveModal] = useState<ModalState | null>(null);
  const [authMessage, setAuthMessage] = useState("");
  const [homeData, setHomeData] = useState<SiteSnapshotResponse>(initialHomeData);
  const todayRailRef = useRef<HTMLDivElement>(null);
  const liveRailRef = useRef<HTMLDivElement>(null);
  const reportRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    fetchSiteSnapshot()
      .then((snapshot) => {
        if (!cancelled) {
          setHomeData(snapshot);
        }
      })
      .catch(() => {
        // Keep the current render stable if the API is offline.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const {
    navigationItems: loadedNavigationItems,
    heroStats: loadedHeroStats,
    featuredMatch: loadedFeaturedMatch,
    todayMatches: loadedTodayMatches,
    liveMatches: loadedLiveMatches,
    predictionRows: loadedPredictionRows,
    proReports: loadedProReports,
    trustedBrands: loadedTrustedBrands,
  } = homeData;

  const closeModal = () => {
    setActiveModal(null);
    setAuthMessage("");
  };

  const openAuth = (mode: "login" | "signup") => {
    setAuthMessage("");
    setActiveModal({ type: "auth", mode });
  };

  const renderModalBody = () => {
    if (!activeModal) {
      return null;
    }

    if (activeModal.type === "auth") {
      const isLogin = activeModal.mode === "login";

      return (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            const email = String(formData.get("email") ?? "");
            const password = String(formData.get("password") ?? "");
            setAuthMessage("Please wait...");
            const authRequest = isLogin ? loginWithPassword(email, password) : registerWithPassword(email, password);
            authRequest
              .then(() => setAuthMessage(isLogin ? "Signed in successfully." : "Account created successfully."))
              .catch(() => setAuthMessage(isLogin ? "Login failed. Check your email and password." : "Signup failed. Try a different email or password."));
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm text-white/[0.72]">
              <span>Email</span>
              <input
                name="email"
                type="email"
                required
                placeholder="name@worldcupintel.com"
                className="w-full rounded-[12px] border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/[0.28] focus:outline-none focus:ring-2 focus:ring-green/70"
              />
            </label>
            <label className="space-y-2 text-sm text-white/[0.72]">
              <span>Password</span>
              <input
                name="password"
                type="password"
                required
                placeholder="Enter your password"
                className="w-full rounded-[12px] border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/[0.28] focus:outline-none focus:ring-2 focus:ring-green/70"
              />
            </label>
          </div>
          {!isLogin ? (
            <label className="space-y-2 text-sm text-white/[0.72]">
              <span>Team / Company</span>
              <input
                type="text"
                placeholder="Optional"
                className="w-full rounded-[12px] border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/[0.28] focus:outline-none focus:ring-2 focus:ring-green/70"
              />
            </label>
          ) : null}
          {authMessage ? (
            <div className="rounded-[14px] border border-green/25 bg-green/10 px-4 py-3 text-sm text-green">{authMessage}</div>
          ) : null}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-[12px] bg-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13b575]"
            >
              {isLogin ? "Continue to Access" : "Create Account"}
            </button>
            <a
              href="#prediction-board"
              className="inline-flex items-center justify-center rounded-[12px] border border-white/10 px-5 py-3 text-sm font-semibold text-white/[0.84] transition hover:bg-white/5"
              onClick={closeModal}
            >
              Browse Prediction Board
            </a>
          </div>
        </form>
      );
    }

    if (activeModal.type === "schedule") {
      return (
        <div className="space-y-3">
          {loadedTodayMatches.map((match) => (
            <button
              key={`${match.home.code}-${match.away.code}`}
              type="button"
              className="flex w-full items-center justify-between rounded-[16px] border border-white/10 bg-white/5 px-4 py-4 text-left transition hover:bg-white/[0.08]"
              onClick={() => setActiveModal({ type: "today", match })}
            >
              <div>
                <div className="text-sm font-semibold text-white">
                  {match.home.code} vs {match.away.code}
                </div>
                <div className="mt-1 text-sm text-white/[0.58]">
                  {match.time} · {match.group} · {match.venue}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="rounded-full bg-green/[0.12] px-3 py-1 text-xs font-semibold text-green">
                  {predictionPercent(match.confidence)} confidence
                </span>
                <ChevronRight className="h-5 w-5 text-white/[0.44]" />
              </div>
            </button>
          ))}
        </div>
      );
    }

    if (activeModal.type === "live-list") {
      return (
        <div className="space-y-3">
          {loadedLiveMatches.map((match) => (
            <button
              key={`${match.home.code}-${match.away.code}`}
              type="button"
              className="flex w-full items-center justify-between rounded-[16px] border border-white/10 bg-white/5 px-4 py-4 text-left transition hover:bg-white/[0.08]"
              onClick={() => setActiveModal({ type: "live", match })}
            >
              <div>
                <div className="text-sm font-semibold text-white">
                  {match.home.code} {liveScoreDisplay(match)} {match.away.code}
                </div>
                <div className="mt-1 text-sm text-white/[0.58]">
                  {match.minute} · {match.group} · {match.venue}
                </div>
              </div>
              <div className="flex items-center gap-3 text-green">
                <Radio className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.12em]">Live</span>
              </div>
            </button>
          ))}
        </div>
      );
    }

    if (activeModal.type === "methodology") {
      return (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[18px] border border-white/10 bg-white/5 p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-green">Step 1</div>
            <h3 className="mt-3 text-lg font-semibold text-white">Scan the slate</h3>
            <p className="mt-2 text-sm leading-7 text-white/[0.64]">
              Start with the daily match rail to isolate the fixtures with the highest confidence and watch value.
            </p>
          </div>
          <div className="rounded-[18px] border border-white/10 bg-white/5 p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-green">Step 2</div>
            <h3 className="mt-3 text-lg font-semibold text-white">Read the board</h3>
            <p className="mt-2 text-sm leading-7 text-white/[0.64]">
              Compare lean, win probability, upset risk and goal potential in one professional table.
            </p>
          </div>
          <div className="rounded-[18px] border border-white/10 bg-white/5 p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-green">Step 3</div>
            <h3 className="mt-3 text-lg font-semibold text-white">Unlock the report</h3>
            <p className="mt-2 text-sm leading-7 text-white/[0.64]">
              Open the premium report layer for deeper tactical and match-intelligence coverage.
            </p>
          </div>
        </div>
      );
    }

    if (activeModal.type === "report-list") {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          {loadedProReports.map((report) => (
            <button
              key={report.title}
              type="button"
              className="rounded-[18px] border border-white/10 bg-white/5 p-5 text-left transition hover:bg-white/[0.08]"
              onClick={() => setActiveModal({ type: "pro-report", report })}
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-green">{report.badge}</div>
              <h3 className="mt-3 text-lg font-semibold text-white">{report.title}</h3>
              <p className="mt-2 text-sm text-white/60">{report.subtitle}</p>
              <div className="mt-4 flex items-center justify-between text-sm text-white/[0.54]">
                <span>{report.insights} insights</span>
                <span>{report.pages} pages</span>
              </div>
            </button>
          ))}
        </div>
      );
    }

    if (activeModal.type === "today") {
      const { match } = activeModal;

      return (
        <div className="space-y-5">
          <div className="rounded-[18px] border border-white/10 bg-white/5 p-5">
            <div className="flex flex-wrap items-center gap-3 text-sm text-white/60">
              <span>{match.time}</span>
              <span>·</span>
              <span>{match.group}</span>
              <span>·</span>
              <span>{match.venue}</span>
            </div>
            <div className="mt-4 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">
              {match.home.name} vs {match.away.name}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <MetricTile label="AI Confidence" value={predictionPercent(match.confidence)} />
            <MetricTile label="Watch Score" value={predictionValue(match.watchScore)} />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-[12px] bg-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13b575]"
              onClick={() => setActiveModal({ type: "featured-report", match: loadedFeaturedMatch })}
            >
              View Match Report
            </button>
            <a
              href="#prediction-board"
              className="inline-flex items-center justify-center rounded-[12px] border border-white/10 px-5 py-3 text-sm font-semibold text-white/[0.84] transition hover:bg-white/5"
              onClick={closeModal}
            >
              Compare on Prediction Board
            </a>
          </div>
        </div>
      );
    }

    if (activeModal.type === "live") {
      const { match } = activeModal;

      return (
        <div className="space-y-5">
          <div className="rounded-[18px] border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between text-sm text-white/60">
              <span>{match.group}</span>
              <span className="rounded-full bg-green/[0.12] px-3 py-1 text-xs font-semibold text-green">{match.minute}</span>
            </div>
            <div className="mt-4 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">
              {match.home.code} {liveScoreDisplay(match)} {match.away.code}
            </div>
            <div className="mt-2 text-sm text-white/[0.54]">{match.venue}</div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <MetricTile label={`${match.home.code} Possession`} value={liveStatDisplay(match.possession, "%")} />
            <MetricTile label={`${match.home.code} Shots`} value={liveStatDisplay(match.shots)} />
            <MetricTile label={`${match.home.code} On Target`} value={liveStatDisplay(match.onTarget)} />
          </div>
          <div className="rounded-[18px] border border-white/10 bg-white/5 p-5">
            <LiveMomentum match={match} />
          </div>
        </div>
      );
    }

    if (activeModal.type === "featured-report") {
      const { match } = activeModal;

      return (
        <div className="space-y-5">
          <div className="rounded-[18px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-green">Featured Match Report</div>
            <div className="mt-3 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">
              {match.home.name} vs {match.away.name}
            </div>
            <div className="mt-2 text-sm text-white/[0.56]">
              {match.time} · {match.venue}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricTile label="AI Lean" value={match.aiLean} />
            <MetricTile label="Confidence" value={predictionPercent(match.confidence)} />
            <MetricTile label="Watch Score" value={predictionValue(match.watchScore)} />
            <MetricTile label="Goal Potential" value={match.goalPotential} />
          </div>
          <div className="rounded-[18px] border border-[#F2C56B]/25 bg-[#F2C56B]/10 p-5">
            <div className="flex items-center gap-3 text-gold">
              <Lock className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-[0.14em]">Premium access required</span>
            </div>
            <p className="mt-3 text-sm leading-7 text-white/70">
              The full report includes sourced context, risk framing, watch triggers and GPT-generated match notes.
            </p>
          </div>
        </div>
      );
    }

    if (activeModal.type === "prediction-report") {
      const { row } = activeModal;
      const isLocked = row.locked ?? true;

      return (
        <div className="space-y-5">
          <div className="rounded-[18px] border border-white/10 bg-white/5 p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-green">Prediction Report</div>
            <div className="mt-3 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">{row.matchLabel}</div>
            <div className="mt-2 text-sm text-white/[0.54]">
              {row.time} · {row.group}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricTile label="AI Lean" value={isLocked ? "Source check" : row.aiLean} />
            <MetricTile label="Confidence" value={predictionPercent(row.confidence, isLocked)} />
            <MetricTile label="Upset Risk" value={isLocked ? "Pending" : row.upsetRisk} />
            <MetricTile label="Goal Potential" value={isLocked ? "Pending" : row.goalPotential} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <MetricTile label="Home Win" value={predictionPercent(row.probabilities.home, isLocked)} />
            <MetricTile label="Draw" value={predictionPercent(row.probabilities.draw, isLocked)} />
            <MetricTile label="Away Win" value={predictionPercent(row.probabilities.away, isLocked)} />
          </div>
        </div>
      );
    }

    if (activeModal.type === "pro-report") {
      const { report } = activeModal;

      return (
        <div className="space-y-5">
          <div
            className="overflow-hidden rounded-[20px] border border-white/10 p-5"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(6,17,29,0.08), rgba(6,17,29,0.32) 46%, rgba(6,17,29,0.8) 100%), url('${report.cover}')`,
              backgroundSize: report.coverSize ?? "cover",
              backgroundPosition: report.coverPosition ?? "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="inline-flex rounded-full bg-white/[0.08] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-green">
              {report.badge}
            </div>
            <div className="mt-4 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">{report.title}</div>
            <div className="mt-2 text-sm text-white/60">{report.subtitle}</div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricTile label="Insights" value={report.insights} />
            <MetricTile label="Pages" value={report.pages} />
          </div>
          <div className="rounded-[18px] border border-[#F2C56B]/25 bg-[#F2C56B]/10 p-5">
            <div className="flex items-center gap-3 text-gold">
              <Lock className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-[0.14em]">Premium locked report</span>
            </div>
            <p className="mt-3 text-sm leading-7 text-white/70">
              Unlock to view the full report body, insight breakdowns and long-form premium analysis.
            </p>
          </div>
        </div>
      );
    }

    if (activeModal.type === "info") {
      const panel = infoPanels[activeModal.infoKey] ?? infoPanels.about;

      return (
        <div className="space-y-5">
          <div className="space-y-3">
            {panel.bullets.map((bullet) => (
              <div key={bullet} className="rounded-[16px] border border-white/10 bg-white/5 px-4 py-4 text-sm leading-7 text-white/[0.72]">
                {bullet}
              </div>
            ))}
          </div>
          {panel.ctaHref && panel.ctaLabel ? (
            <a
              href={panel.ctaHref}
              className="inline-flex items-center justify-center rounded-[12px] bg-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13b575]"
              onClick={closeModal}
            >
              {panel.ctaLabel}
            </a>
          ) : null}
        </div>
      );
    }

    return null;
  };

  const modalTitle =
    activeModal?.type === "auth"
      ? activeModal.mode === "login"
        ? "Access your account"
        : "Create premium access"
      : activeModal?.type === "schedule"
        ? "Full match schedule"
        : activeModal?.type === "live-list"
          ? "All live matches"
          : activeModal?.type === "methodology"
            ? "Prediction methodology"
            : activeModal?.type === "report-list"
              ? "All pro reports"
              : activeModal?.type === "today"
                ? `${activeModal.match.home.code} vs ${activeModal.match.away.code}`
                : activeModal?.type === "live"
                  ? `${activeModal.match.home.code} vs ${activeModal.match.away.code} live center`
                  : activeModal?.type === "featured-report"
                    ? "Match report preview"
                    : activeModal?.type === "prediction-report"
                      ? "Prediction report preview"
                      : activeModal?.type === "pro-report"
                        ? activeModal.report.title
                        : activeModal?.type === "info"
                          ? (infoPanels[activeModal.infoKey] ?? infoPanels.about).title
                          : "";

  const modalEyebrow =
    activeModal?.type === "auth"
      ? activeModal.mode === "login"
        ? "Account"
        : "Premium Access"
      : activeModal?.type === "schedule"
        ? "Matches"
        : activeModal?.type === "live-list"
          ? "Live Center"
          : activeModal?.type === "methodology"
            ? "Prediction Board"
            : activeModal?.type === "report-list"
              ? "Pro Reports"
              : activeModal?.type === "today"
                ? activeModal.match.group
                : activeModal?.type === "live"
                  ? `${activeModal.match.group} · ${activeModal.match.minute}`
                  : activeModal?.type === "featured-report"
                    ? "Featured Match"
                    : activeModal?.type === "prediction-report"
                      ? "Board Row"
                      : activeModal?.type === "pro-report"
                        ? activeModal.report.badge
                        : activeModal?.type === "info"
                          ? (infoPanels[activeModal.infoKey] ?? infoPanels.about).eyebrow
                          : "";

  const modalDescription =
    activeModal?.type === "auth"
      ? activeModal.mode === "login"
        ? "Sign in to continue into the premium match intelligence workflow."
        : "Set up premium access for reports, match previews and locked analysis."
      : activeModal?.type === "schedule"
        ? "Review the full slate and jump straight into any match preview."
        : activeModal?.type === "live-list"
          ? "Track all active matches and jump into the live center you need."
          : activeModal?.type === "methodology"
            ? "A compact explanation of how the board is structured."
            : activeModal?.type === "report-list"
              ? "Browse the current premium report library."
              : activeModal?.type === "info"
                ? (infoPanels[activeModal.infoKey] ?? infoPanels.about).description
                : undefined;

  return (
    <>
      <MobileHomePage />
      <main id="top" className="hidden min-h-screen bg-surface text-ink md:block">
        <div className="bg-[#06111D]">
          <Header navigationItems={loadedNavigationItems} onOpenAuth={openAuth} />
          <Hero
            stats={loadedHeroStats}
            featuredMatch={loadedFeaturedMatch}
            onOpenReport={() => setActiveModal({ type: "featured-report", match: loadedFeaturedMatch })}
          />
        </div>

          <div className="relative bg-[#F7F9FC] pb-0 pt-0 md:pt-0">
            <section className="home-page-container">
              <section id="todays-matches" className="scroll-mt-24 py-2">
              <SectionHeader
                title="Today&apos;s Matches"
                subtitle="5 Matches"
                action={{ label: "Open Schedule", onClick: () => setActiveModal({ type: "schedule" }) }}
                subtitleClassName="text-green"
              />
              <RailShell railRef={todayRailRef}>
                <div className="rail-track rail-track-light">
                  {loadedTodayMatches.map((match) => (
                    <div key={`${match.home.code}-${match.away.code}`} data-rail-card="true" className="w-[172px] shrink-0 sm:w-[184px] min-[1180px]:w-[calc((100%_-_48px)/5)]">
                      <TodayMatchCard match={match} onPreview={() => setActiveModal({ type: "today", match })} />
                    </div>
                  ))}
                </div>
              </RailShell>
            </section>

            <section id="live-matches" className="scroll-mt-24 py-1.5">
              <SectionHeader
                title="Live Matches"
                subtitle="Source Check"
                action={{ label: "Open Live List", onClick: () => setActiveModal({ type: "live-list" }) }}
                subtitleClassName="text-green"
              />
              <RailShell railRef={liveRailRef}>
                <div className="rail-track rail-track-dark">
                  {loadedLiveMatches.map((match) => (
                    <div key={`${match.home.code}-${match.away.code}`} data-rail-card="true" className="w-[min(318px,calc(100vw-32px))] shrink-0 min-[1180px]:w-[calc((100%_-_24px)/3)]">
                      <LiveMatchCard match={match} onOpen={() => setActiveModal({ type: "live", match })} />
                    </div>
                  ))}
                </div>
              </RailShell>
            </section>

            <section id="prediction-board" className="scroll-mt-24 py-1.5">
              <SectionHeader
                title="AI Prediction Board"
                subtitle="Predictions powered by advanced AI models"
                action={{ label: "Explain Board", onClick: () => setActiveModal({ type: "methodology" }) }}
              />
              <PredictionBoard
                rows={loadedPredictionRows}
                onOpenReport={(row) => setActiveModal({ type: "prediction-report", row })}
              />
            </section>

            <section id="pro-reports" className="scroll-mt-24 py-2">
              <SectionHeader
                title="Pro Reports"
                subtitle="Source-checked reports unlocked after GPT review"
                action={{ label: "Open Report Library", onClick: () => setActiveModal({ type: "report-list" }) }}
              />
              <RailShell railRef={reportRailRef}>
                <div className="rail-track rail-track-light">
                  {loadedProReports.map((report) => (
                    <div key={report.title} data-rail-card="true" className="w-[218px] shrink-0 sm:w-[236px] min-[980px]:w-[calc((100%_-_36px)/4)]">
                      <ProReportCard report={report} onOpen={() => setActiveModal({ type: "pro-report", report })} />
                    </div>
                  ))}
                </div>
              </RailShell>
            </section>
          </section>

          <div id="trusted-data" className="scroll-mt-24">
            <TrustedDataStrip brands={loadedTrustedBrands} />
          </div>
        </div>

        <Footer columns={footerColumns} onOpenInfo={(infoKey) => setActiveModal({ type: "info", infoKey })} />
      </main>

      <ActionModal
        open={activeModal !== null && activeModal.type !== "auth"}
        onClose={closeModal}
        eyebrow={modalEyebrow}
        title={modalTitle}
        description={modalDescription}
      >
        {activeModal?.type === "auth" ? null : renderModalBody()}
      </ActionModal>
      {activeModal?.type === "auth" ? (
        <EmbeddedAuthModal
          mode={activeModal.mode}
          onClose={closeModal}
          onModeChange={(mode) => {
            setAuthMessage("");
            setActiveModal({ type: "auth", mode });
          }}
        />
      ) : null}
    </>
  );
}
