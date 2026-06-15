import Image from "next/image";

import { HeaderAuthActions } from "@/components/HeaderAuthActions";
import type { NavigationItem } from "@/lib/mockData";

type HeaderProps = {
  navigationItems: NavigationItem[];
  onOpenAuth: (mode: "login" | "signup") => void;
  activeHref?: string;
};

export function Header({ navigationItems, onOpenAuth, activeHref }: HeaderProps) {
  return (
    <header className="border-b border-white/10 bg-[#020912] text-white">
      <div className="home-page-container grid min-h-[66px] grid-cols-[auto_1fr_auto] items-center gap-5 min-[980px]:grid-cols-[220px_minmax(0,1fr)_192px]">
        <a href="#top" className="flex items-center gap-3 self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111D]">
          <Image
            src="/assets/svg/logo-mark.svg"
            alt="World Cup Match Intelligence"
            width={38}
            height={38}
            className="h-[38px] w-[38px] rounded-[10px]"
          />
          <div>
            <div className="text-[16px] font-bold uppercase leading-none tracking-[0.02em]">World Cup</div>
            <div className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-green">
              Match Intelligence
            </div>
          </div>
        </a>

        <nav className="hidden items-center justify-center gap-5 self-stretch min-[820px]:flex min-[980px]:gap-[2rem]">
          {navigationItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`relative inline-flex items-center py-[1.25rem] text-[12px] font-semibold leading-none transition min-[980px]:text-[13px] ${
                activeHref === item.href ? "text-white" : "text-white/[0.78] hover:text-white"
              } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111D]`}
            >
              {item.label}
              {activeHref === item.href ? (
                <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-green" />
              ) : null}
            </a>
          ))}
        </nav>

        <HeaderAuthActions variant="home" onOpenAuth={onOpenAuth} />
      </div>
    </header>
  );
}
