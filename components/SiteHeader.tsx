import Link from "next/link";
import Image from "next/image";

import { HeaderAuthActions } from "@/components/HeaderAuthActions";
import type { NavigationItem } from "@/lib/mockData";

export function SiteHeader({
  activePath,
  navigationItems,
  variant = "default",
}: {
  activePath: string;
  navigationItems: NavigationItem[];
  variant?: "default" | "minimal";
}) {
  const isMinimal = variant === "minimal";

  return (
    <header className={`${isMinimal ? "bg-transparent" : "border-b border-white/10 bg-[#020912]"} text-white`}>
      <div
        className={`page-container grid items-center ${
          isMinimal
            ? "min-h-[58px] !max-w-none grid-cols-[auto] !px-7 pt-3 sm:min-h-[62px] sm:pt-4"
            : "min-h-[56px] grid-cols-[auto_1fr_auto] gap-5 min-[980px]:grid-cols-[206px_minmax(0,1fr)_178px]"
        }`}
      >
        <Link href="/" className="flex items-center gap-3 self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111D]">
          <Image src="/assets/svg/logo-mark.svg" alt="World Cup Match Intelligence" width={34} height={34} className="h-[34px] w-[34px] rounded-[9px]" />
          <div>
            <div className="text-[14.5px] font-bold uppercase leading-none tracking-[0.02em]">World Cup</div>
            <div className="mt-1 text-[7.8px] font-bold uppercase tracking-[0.14em] text-green">Match Intelligence</div>
          </div>
        </Link>

        {!isMinimal ? (
          <nav className="hidden items-center justify-center gap-5 self-stretch min-[820px]:flex min-[980px]:gap-[1.75rem]">
            {navigationItems.map((item) => {
              const isActive = activePath === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`relative inline-flex items-center py-[1.05rem] text-[11.5px] font-semibold leading-none transition min-[980px]:text-[12px] ${
                    isActive ? "text-white" : "text-white/[0.78] hover:text-white"
                  } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111D]`}
                >
                  {item.label}
                  {isActive ? <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-green" /> : null}
                </Link>
              );
            })}
          </nav>
        ) : null}

        {!isMinimal ? (
          <HeaderAuthActions variant="site" />
        ) : null}
      </div>
    </header>
  );
}
