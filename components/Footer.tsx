import Image from "next/image";

import type { FooterColumn } from "@/lib/mockData";
import { socialAssetIcons } from "@/lib/siteData";
import { SocialShareButtons } from "./SocialShareButtons";

export function Footer({
  columns,
  onOpenInfo,
}: {
  columns: FooterColumn[];
  onOpenInfo: (modalKey: string) => void;
}) {
  return (
    <footer id="site-footer" className="bg-[#030c16] text-white">
      <div className="home-page-container py-5">
        <div className="grid gap-5 border-b border-white/[0.08] pb-5 lg:grid-cols-[0.92fr_2.08fr]">
          <div>
            <div className="flex items-center gap-3">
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
            </div>

            <p className="mt-3.5 max-w-[214px] text-[10.75px] leading-[1.62] text-white/[0.66]">
              Sourced predictions.
              <br />
              Clear report context.
              <br />
              No guaranteed outcomes.
            </p>

            <SocialShareButtons icons={socialAssetIcons} className="mt-3.5" />
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title} className="lg:border-l lg:border-white/[0.08] lg:pl-5">
                <h3 className="text-[8.75px] font-semibold uppercase tracking-[0.18em] text-white/[0.46]">{column.title}</h3>
                <ul className="mt-3 space-y-[7px] text-[10.75px] text-white/70">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href ? (
                        <a
                          href={link.href}
                          className="inline-flex min-h-6 items-center transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/[0.65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030c16]"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex min-h-6 items-center transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/[0.65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030c16]"
                          onClick={() => onOpenInfo(link.modalKey ?? "about")}
                        >
                          {link.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 pt-3.5 text-[10.25px] text-white/[0.42] md:flex-row md:items-center md:justify-between">
          <p>Predictions are for informational purposes only. We do not promote or condone gambling.</p>
          <p>&copy; {new Date().getFullYear()} World Cup Match Intelligence. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
