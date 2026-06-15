import Image from "next/image";
import Link from "next/link";

import { HeaderAuthActions } from "@/components/HeaderAuthActions";
import { routeNavigationItems } from "@/lib/siteData";

export function LiveCenterHeader() {
  return (
    <header className="bg-[#02101c] text-white shadow-[0_12px_32px_rgba(2,12,24,0.22)]">
      <div className="mx-auto grid min-h-[72px] max-w-[1440px] grid-cols-[auto_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[250px_1fr_324px]">
        <Link href="/" aria-label="World Cup Match Intelligence home" className="flex min-w-0 items-center gap-3">
          <Image src="/assets/live-center/logos/world-cup-match-intelligence-logo.svg" alt="World Cup Match Intelligence" width={190} height={42} className="h-[42px] w-[190px] max-w-full" />
        </Link>

        <nav className="hidden items-stretch justify-center gap-8 self-stretch lg:flex">
          {routeNavigationItems.map((item) => {
            const active = item.href === "/live";
            return (
              <Link key={item.href} href={item.href} className={`relative inline-flex items-center text-[13px] font-semibold ${active ? "text-green" : "text-white/86 hover:text-white"}`}>
                {item.label === "Live" ? "Live" : item.label}
                {active ? <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-green" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2.5">
          <Link href="/pro-reports" className="hidden h-9 items-center rounded-[5px] border border-green px-4 text-[12px] font-semibold text-green transition hover:bg-green/10 sm:inline-flex">
            Upgrade to Pro
          </Link>
          <HeaderAuthActions variant="secondary" />
        </div>
      </div>
    </header>
  );
}
