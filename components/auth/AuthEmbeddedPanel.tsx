"use client";

import Image from "next/image";

import { CompactAuthCard } from "./CompactAuthCard";

export function AuthEmbeddedPanel({
  mode,
  onModeChange,
}: {
  mode: "login" | "signup";
  onModeChange?: (mode: "login" | "signup") => void;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[940px] overflow-hidden rounded-[24px] border border-white/[0.10] bg-[#06111D] shadow-[0_34px_90px_rgba(0,0,0,0.42)] md:grid-cols-[52%_48%]">
      <div className="relative hidden min-h-[520px] overflow-hidden md:block">
        <Image
          src="/assets/auth/backgrounds/auth-desktop-visual-panel.png"
          alt=""
          fill
          priority
          sizes="490px"
          className="object-cover object-[42%_center]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,11,18,0.18),rgba(2,11,18,0.05)_48%,rgba(2,11,18,0.28)),linear-gradient(180deg,rgba(2,11,18,0.02),rgba(2,11,18,0.22)_56%,rgba(2,11,18,0.72))]" />
        <div className="relative z-[1] flex h-full flex-col p-8">
          <Image
            src="/assets/auth/logos/world-cup-match-intelligence-logo.svg"
            alt="World Cup Match Intelligence"
            width={150}
            height={40}
            className="h-auto w-[150px]"
          />
          <div className="mt-auto pb-8">
            <h2 className="max-w-[360px] text-[34px] font-extrabold leading-[1.06] tracking-[-0.045em] text-white">
              <span className="text-[#16C784]">Premium</span> Insights.
              <br />
              <span className="text-[#16C784]">Sourced</span> Predictions.
              <br />
              <span className="text-[#16C784]">Clearer</span> Reports.
            </h2>
            <p className="mt-5 max-w-[300px] text-[13px] leading-6 text-white/76">
              GPT-powered analysis with source notes, risk context, and locked report access.
            </p>
          </div>
          <p className="text-[11px] font-semibold text-white/72">Built for private match research and report access.</p>
        </div>
      </div>

      <div className="relative flex min-h-[520px] items-center justify-center bg-[radial-gradient(circle_at_82%_12%,rgba(120,220,255,0.11),transparent_34%),linear-gradient(180deg,rgba(7,21,34,0.95),rgba(3,12,22,0.98))] p-5 sm:p-8">
        <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
        <CompactAuthCard mode={mode} onModeChange={onModeChange} />
      </div>
    </div>
  );
}
