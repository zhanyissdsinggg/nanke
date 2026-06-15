"use client";

import { BarChart3, Brain, DatabaseZap, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { MouseEventHandler, ReactNode } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { HeaderAuthActions } from "@/components/HeaderAuthActions";
import { SocialShareButtons } from "@/components/SocialShareButtons";
import { emitSiteToast } from "@/components/ToastHost";
import { subscribeNewsletter } from "@/lib/apiClient";
import { secondaryAssets, secondaryNav } from "@/lib/secondary/mockData";

export function SecondaryHeader({ activePath }: { activePath: string }) {
  return (
    <header className="bg-[#02101c] text-white">
      <div className="mx-auto grid min-h-[72px] max-w-[1440px] grid-cols-[auto_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[250px_1fr_324px]">
        <Link href="/" aria-label="World Cup Match Intelligence home" className="flex items-center">
          <Image src={secondaryAssets.logo} alt="World Cup Match Intelligence" width={190} height={42} className="h-[42px] w-[190px] max-w-full" />
        </Link>
        <nav className="hidden items-stretch justify-center gap-8 self-stretch lg:flex">
          {secondaryNav.map((item) => {
            const active = activePath === item.href;
            return (
              <Link key={item.href} href={item.href} className={`relative inline-flex items-center text-[13px] font-semibold ${active ? "text-green" : "text-white/86 hover:text-white"}`}>
                {item.label}
                {active ? <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-green" /> : null}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center justify-end gap-2.5">
          <Link href="/pro-reports" className="hidden h-9 items-center rounded-[5px] border border-green px-4 text-[12px] font-semibold text-green transition hover:bg-green/10 sm:inline-flex">Upgrade to Pro</Link>
          <HeaderAuthActions variant="secondary" />
        </div>
      </div>
    </header>
  );
}

export function PageBreadcrumb({ current }: { current: string }) {
  return (
    <div className="flex items-center gap-2 text-[12px] font-medium text-[#667085]">
      <Link href="/" className="inline-flex min-h-6 items-center hover:text-[#07111F]">Home</Link>
      <span>/</span>
      <span className="font-semibold text-green">{current}</span>
    </div>
  );
}

export function PageShell({
  activePath,
  current,
  title,
  badge,
  subtitle,
  action,
  children,
}: {
  activePath: string;
  current: string;
  title: string;
  badge?: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#F7F9FC] text-[#07111F]">
      <SecondaryHeader activePath={activePath} />
      <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8">
        <PageBreadcrumb current={current} />
        <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[36px] font-black leading-tight tracking-[-0.035em] sm:text-[42px]">{title}</h1>
              {badge ? <span className="rounded-[5px] bg-green px-3 py-2 text-[12px] font-black uppercase text-white">{badge}</span> : null}
            </div>
            <p className="mt-2 max-w-[760px] text-[15px] font-medium text-[#667085]">{subtitle}</p>
          </div>
          {action}
        </div>
        {children}
      </div>
      <SecondaryFooter />
    </main>
  );
}

export function SecondaryButton({ children, message = "Request processed.", onClick }: { children: ReactNode; message?: string; onClick?: MouseEventHandler<HTMLButtonElement> }) {
  return (
    <FeedbackButton message={message} onClick={onClick} className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-[5px] border border-[#DDE7F0] bg-white px-4 text-[12px] font-semibold text-[#344054] shadow-[0_10px_24px_rgba(9,30,54,0.06)] transition hover:bg-[#F8FBFE]">
      {children}
    </FeedbackButton>
  );
}

export function KpiCard({ icon, label, value, note, tone = "green" }: { icon: ReactNode; label: string; value: string; note: string; tone?: "green" | "blue" | "purple" | "yellow" | "red" }) {
  const tones = {
    green: "bg-green/12 text-green",
    blue: "bg-[#155EEF]/10 text-[#155EEF]",
    purple: "bg-[#7C3AED]/10 text-[#7C3AED]",
    yellow: "bg-[#F9B400]/12 text-[#E59F00]",
    red: "bg-[#EF4444]/10 text-[#EF4444]",
  };
  return (
    <div className="rounded-[8px] border border-[#E5EAF0] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.05)]">
      <div className="flex items-center gap-4">
        <span className={`inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${tones[tone]}`}>{icon}</span>
        <div>
          <div className="text-[14px] font-semibold text-[#344054]">{label}</div>
          <div className="mt-1 text-[30px] font-black leading-none tracking-[-0.035em]">{value}</div>
          <div className="mt-2 text-[12px] font-medium text-[#667085]">{note}</div>
        </div>
      </div>
    </div>
  );
}

export function TrustFeatureStrip() {
  const features = [
    { icon: DatabaseZap, title: "Current Data", body: "Match context is refreshed through the backend data flow" },
    { icon: Brain, title: "GPT Source Review", body: "Analysis is shown after current sources are checked" },
    { icon: ShieldCheck, title: "Transparent Limits", body: "Unverified recommendations stay locked or pending" },
    { icon: BarChart3, title: "Informational Reports", body: "Reports are research tools, not guaranteed outcomes" },
  ];
  return (
    <section className="mt-8 grid gap-4 rounded-[8px] border border-[#E5EAF0] bg-white px-5 py-5 shadow-[0_14px_34px_rgba(15,34,56,0.04)] md:grid-cols-2 xl:grid-cols-4">
      {features.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <div key={feature.title} className={`flex items-start gap-4 ${index > 0 ? "xl:border-l xl:border-[#E5EAF0] xl:pl-8" : ""}`}>
            <Icon className="mt-1 h-8 w-8 shrink-0 text-[#155EEF]" />
            <div>
              <h3 className="text-[14px] font-bold">{feature.title}</h3>
              <p className="mt-1 text-[12px] leading-[1.45] text-[#667085]">{feature.body}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function SecondaryFooter() {
  const emailRef = useRef<HTMLInputElement>(null);
  const columns = [
    { title: "Product", links: [["Live Center", "/live/brazil-vs-sweden"], ["AI Predictions", "/ai-predictions"], ["Pro Reports", "/pro-reports"], ["Stats", "/stats"]] },
    { title: "Company", links: [["About Us", "/about"], ["Careers", "/careers"], ["Blog", "/blog"], ["Contact", "/contact"]] },
    { title: "Resources", links: [["Help Center", "/help"], ["Privacy Policy", "/privacy"], ["Terms of Service", "/terms"]] },
  ];
  const socials = [
    { label: "X", src: secondaryAssets.social.x },
    { label: "Instagram", src: secondaryAssets.social.instagram },
    { label: "YouTube", src: secondaryAssets.social.youtube },
    { label: "LinkedIn", src: secondaryAssets.social.linkedin },
  ];
  return (
    <footer className="bg-[#02101c] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[1.2fr_1.7fr_1fr]">
        <div>
          <Image src={secondaryAssets.logo} alt="World Cup Match Intelligence" width={190} height={42} className="h-[42px] w-[190px]" />
          <p className="mt-4 max-w-[240px] text-[13px] leading-[1.58] text-white/62">AI-powered insights for the world&apos;s biggest moments.</p>
          <SocialShareButtons icons={socials} className="mt-5" />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-[13px] font-bold">{column.title}</h3>
              <ul className="mt-4 space-y-2.5 text-[12px] text-white/62">
                {column.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="inline-flex min-h-7 items-center transition hover:text-white">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div>
          <h3 className="text-[13px] font-bold">Newsletter</h3>
          <p className="mt-4 text-[12px] leading-[1.5] text-white/62">Get the latest match intelligence and insights.</p>
          <div className="mt-5 flex overflow-hidden rounded-[5px] border border-white/14 bg-white/6">
            <input ref={emailRef} aria-label="Email address" placeholder="Enter your email" className="min-w-0 flex-1 bg-transparent px-4 text-[12px] text-white outline-none placeholder:text-white/42" />
            <FeedbackButton
              message="Newsletter subscription saved."
              onClick={(event) => {
                event.preventDefault();
                const email = emailRef.current?.value.trim() ?? "";
                if (!email) {
                  emitSiteToast("Enter an email address first.");
                  return;
                }
                subscribeNewsletter(email, "secondary-footer")
                  .then(() => emitSiteToast("Newsletter subscription saved."))
                  .catch(() => emitSiteToast("Could not subscribe. Please try again."));
              }}
              className="h-10 bg-green px-4 text-[12px] font-bold text-white"
            >
              Subscribe
            </FeedbackButton>
          </div>
        </div>
      </div>
      <div className="border-t border-white/8 py-4 text-center text-[11px] text-white/46">© 2024 World Cup Match Intelligence. All rights reserved.</div>
    </footer>
  );
}

export function Flag({ flagKey, size = 24 }: { flagKey: keyof typeof secondaryAssets.flags; size?: number }) {
  return (
    <span className="relative inline-flex shrink-0 overflow-hidden rounded-full border border-white bg-white shadow-sm" style={{ width: size, height: size }}>
      <Image src={secondaryAssets.flags[flagKey]} alt="" fill sizes={`${size}px`} className="object-cover object-center" />
    </span>
  );
}
