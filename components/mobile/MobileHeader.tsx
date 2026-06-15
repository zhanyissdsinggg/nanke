"use client";

import Image from "next/image";
import { ArrowUpFromLine, BatteryFull, Bell, CalendarDays, Filter, Menu, Search, Signal, Wifi, X } from "lucide-react";

type HeaderAction = "bell" | "calendar" | "filter" | "search" | "export" | "menu" | "close";

const actionIcon = {
  bell: Bell,
  calendar: CalendarDays,
  filter: Filter,
  search: Search,
  export: ArrowUpFromLine,
  menu: Menu,
  close: X,
};

export function MobileHeader({
  action = "menu",
  title,
  onAction,
}: {
  action?: HeaderAction;
  title?: string;
  onAction?: () => void;
}) {
  const ActionIcon = actionIcon[action];
  const showDot = action === "bell" || action === "filter";
  const logoMark = (
    <span className="relative inline-flex h-[42px] w-[42px] shrink-0 overflow-hidden">
      <Image src="/assets/mobile-pages/logos/world-cup-match-intelligence-logo.svg" alt="" width={171} height={42} className="h-[42px] w-[171px] max-w-none object-left" />
    </span>
  );

  return (
    <header className="sticky top-0 z-30 w-full max-w-full overflow-hidden border-b border-white/[0.06] bg-[#03101a]/86 px-5 pb-4 pt-[18px] text-white backdrop-blur-xl md:hidden">
      <div className="flex h-[24px] items-center justify-between px-2">
        <span className="text-[17px] font-bold leading-none tracking-[-0.01em] text-white">9:41</span>
        <span className="flex items-center gap-1.5 text-white">
          <Signal className="h-[16px] w-[16px] stroke-[3]" />
          <Wifi className="h-[16px] w-[16px] stroke-[3]" />
          <BatteryFull className="h-[22px] w-[22px] stroke-[2.5]" />
        </span>
      </div>
      <div className={`mt-5 grid h-[42px] items-center ${title ? "grid-cols-[42px_minmax(0,1fr)_42px]" : "grid-cols-[minmax(0,1fr)_42px]"}`}>
        <a href="/" className="flex min-w-0 items-center gap-2.5 overflow-hidden" aria-label="World Cup Match Intelligence home">
          {logoMark}
          {!title ? (
            <span className="min-w-0">
              <span className="block truncate text-[25px] font-black uppercase leading-[1.02] tracking-[0.06em] text-white">World Cup</span>
              <span className="mt-0.5 block truncate text-[12px] font-black uppercase leading-none tracking-[0.28em] text-green">Match Intelligence</span>
            </span>
          ) : null}
        </a>

        {title ? <div className="min-w-0 truncate px-3 text-center text-[18px] font-bold leading-tight tracking-[-0.01em] text-white">{title}</div> : null}

        <button
          type="button"
          aria-label={action === "menu" ? "Open menu" : `${action} action`}
          onClick={onAction}
          className={`relative justify-self-end inline-flex h-10 w-10 items-center justify-center rounded-full transition ${action === "export" ? "text-green" : "text-white/90"}`}
        >
          <ActionIcon className="h-[24px] w-[24px]" />
          {showDot ? <span className="absolute right-[7px] top-[7px] h-2.5 w-2.5 rounded-full bg-green shadow-[0_0_0_2px_#03101a]" /> : null}
        </button>
      </div>
    </header>
  );
}
