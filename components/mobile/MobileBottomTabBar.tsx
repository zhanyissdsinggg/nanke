"use client";

import Link from "next/link";
import { BrainCircuit, CalendarDays, FileText, Home, Menu, Radio } from "lucide-react";

type MobileTab = "home" | "live" | "matches" | "ai" | "reports" | "none";

const tabs = [
  { key: "home", label: "Home", href: "/", Icon: Home },
  { key: "live", label: "Live", href: "/live", Icon: Radio },
  { key: "matches", label: "Matches", href: "/matches", Icon: CalendarDays },
  { key: "ai", label: "AI Picks", href: "/ai-predictions", Icon: BrainCircuit },
  { key: "reports", label: "Reports", href: "/pro-reports", Icon: FileText },
] as const;

export function MobileBottomTabBar({
  activeTab,
  showMoreTab = false,
  onMore,
}: {
  activeTab: MobileTab;
  showMoreTab?: boolean;
  onMore?: () => void;
}) {
  const tabCount = showMoreTab ? 6 : 5;

  return (
    <nav className="relative z-40 w-full max-w-[100vw] shrink-0 overflow-hidden px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 md:hidden">
      <div
        className="grid min-h-[72px] w-full items-center gap-0 rounded-[24px] border border-white/[0.09] bg-[#071522]/90 px-1.5 py-2 shadow-[0_-18px_42px_rgba(0,0,0,0.32)] backdrop-blur-xl"
        style={{ gridTemplateColumns: `repeat(${tabCount}, minmax(0, 1fr))` }}
      >
        {tabs.map(({ key, label, href, Icon }) => {
          const active = activeTab === key;

          return (
            <Link
              key={key}
              href={href}
              className={`relative flex h-[58px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-[13px] px-0 text-[11px] font-medium transition ${
                active ? "text-green" : "text-[#a4afbd]"
              }`}
            >
              {active ? <span className="absolute left-1/2 top-[-8px] h-[3px] w-[42px] -translate-x-1/2 rounded-full bg-green shadow-[0_0_18px_rgba(22,199,132,0.55)]" /> : null}
              <Icon className="relative h-[23px] w-[23px]" />
              <span className="relative max-w-full truncate leading-none">{label}</span>
            </Link>
          );
        })}
        {showMoreTab ? (
          <button
            type="button"
            onClick={onMore}
            className="relative flex h-[58px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-[13px] px-0 text-[11px] font-medium text-[#a4afbd] transition"
          >
            <Menu className="relative h-[23px] w-[23px]" />
            <span className="relative max-w-full truncate leading-none">More</span>
          </button>
        ) : null}
      </div>
    </nav>
  );
}
