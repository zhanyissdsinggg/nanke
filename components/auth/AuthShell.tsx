import Image from "next/image";
import type { ReactNode } from "react";

type AuthShellProps = {
  children: ReactNode;
  mode: "login" | "signup";
};

const mobileBackground = {
  login: "/assets/auth/backgrounds/auth-mobile-login-bg.png",
  signup: "/assets/auth/backgrounds/auth-mobile-signup-bg.png",
};

export function AuthShell({ children, mode }: AuthShellProps) {
  return (
    <main className="min-h-screen bg-[#020B12] text-[#F4F7FA]">
      <section className="relative hidden min-h-screen overflow-hidden p-4 md:block">
        <div className="relative min-h-[calc(100vh-32px)] overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#06111D] shadow-[0_38px_110px_rgba(0,0,0,0.48)]">
          <Image
            src="/assets/auth/backgrounds/auth-desktop-visual-panel.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,11,18,0.18)_0%,rgba(2,11,18,0.05)_42%,rgba(2,11,18,0.54)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_8%,rgba(120,220,255,0.10),transparent_30%),linear-gradient(180deg,rgba(2,11,18,0.08)_0%,rgba(2,11,18,0.0)_42%,rgba(2,11,18,0.42)_100%)]" />

          <div className="relative z-[1] flex min-h-[calc(100vh-32px)]">
            <div className="relative flex w-[52%] flex-col px-8 py-7 lg:px-11 lg:py-8">
              <AuthLogo />
              <div className="mt-[17vh]">
                <h1 className="max-w-[520px] text-4xl font-extrabold leading-tight tracking-[-0.045em] text-white lg:text-5xl">
                  <span className="text-[#16C784]">Premium</span> Insights.
                  <br />
                  <span className="text-[#16C784]">Sourced</span> Predictions.
                  <br />
                  <span className="text-[#16C784]">Clearer</span> Reports.
                </h1>
                <p className="mt-6 max-w-[360px] text-[15px] leading-7 text-[#C7D1DC]">
                  GPT-powered analysis with source notes, risk context, and locked report access.
                </p>
              </div>
              <p className="mt-auto pb-4 text-[12px] font-medium text-white/72">Built for private match research and report access.</p>
            </div>

            <div className="flex w-[48%] items-center justify-center px-8 py-10">{children}</div>
          </div>
        </div>
      </section>

      <section className="relative flex min-h-[100svh] overflow-hidden px-5 pb-5 pt-5 md:hidden">
        <Image src={mobileBackground[mode]} alt="" fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,11,18,0.04)_0%,rgba(2,11,18,0.18)_36%,rgba(2,11,18,0.82)_100%)]" />
        <div className="relative z-[1] flex min-h-[calc(100svh-40px)] w-full flex-col">
          <AuthLogo compact />
          {mode === "login" ? (
            <div className="mt-[16vh] max-w-[300px]">
              <h1 className="text-[28px] font-extrabold leading-[1.12] tracking-[-0.045em] text-white">
                <span className="text-[#16C784]">Premium</span> Insights.
                <br />
                <span className="text-[#16C784]">Sourced</span> Predictions.
                <br />
                <span className="text-[#16C784]">Clearer</span> Reports.
              </h1>
              <p className="mt-4 max-w-[250px] text-[12px] leading-5 text-white/78">
                GPT-powered analysis with source notes and locked report access.
              </p>
            </div>
          ) : null}
          <div className="mt-auto">{children}</div>
        </div>
      </section>
    </main>
  );
}

export function AuthLogo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="/" aria-label="World Cup Match Intelligence home" className={`inline-flex w-fit items-center gap-2.5 ${compact ? "scale-[0.92] origin-left" : ""}`}>
      <Image
        src="/assets/auth/logos/world-cup-match-intelligence-logo.svg"
        alt="World Cup Match Intelligence"
        width={172}
        height={44}
        priority
        className="h-auto w-[156px] lg:w-[172px]"
      />
    </a>
  );
}
