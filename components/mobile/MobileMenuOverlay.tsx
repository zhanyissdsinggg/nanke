"use client";

import Link from "next/link";
import { BarChart3, CalendarDays, ChevronRight, FileText, HelpCircle, Home, Lock, Mail, Radio, Settings, Shield, Trophy, X } from "lucide-react";

import { UnlockPredictionButton } from "@/components/UnlockPredictionButton";

const primaryItems = [
  { label: "Home", href: "/", Icon: Home },
  { label: "Live Matches", href: "/live", Icon: Radio },
  { label: "Matches", href: "/matches", Icon: CalendarDays },
  { label: "AI Predictions", href: "/ai-predictions", Icon: Trophy },
  { label: "Pro Reports", href: "/pro-reports", Icon: FileText },
  { label: "Stats", href: "/stats", Icon: BarChart3 },
  { label: "About Us", href: "/about", Icon: HelpCircle },
];

const supportItems = [
  { label: "Settings", href: "/about", Icon: Settings },
  { label: "Help Center", href: "/about", Icon: Shield },
  { label: "Contact Us", href: "/about", Icon: Mail },
];

export function MobileMenuOverlay({
  open,
  onClose,
  onOpenAuth,
}: {
  open: boolean;
  onClose: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#030b13] text-white md:hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_8%,rgba(22,199,132,0.1),transparent_26%),linear-gradient(180deg,#04101b,#020810)]" />
      <div className="relative flex min-h-screen flex-col px-6 pb-8 pt-[26px]">
        <div className="flex justify-end">
          <button type="button" aria-label="Close menu" onClick={onClose} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/80">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-green/40 bg-green/10 text-green">
            <Home className="h-5 w-5" />
          </span>
          <div>
            <div className="text-[13px] font-semibold">Welcome Back!</div>
            <div className="mt-0.5 text-[10.5px] text-white/48">Sign in to your account</div>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => onOpenAuth("login")} className="inline-flex h-11 items-center justify-center rounded-[7px] bg-green text-[12px] font-semibold text-white">
            Log In
          </button>
          <button type="button" onClick={() => onOpenAuth("signup")} className="inline-flex h-11 items-center justify-center rounded-[7px] border border-white/14 bg-white/[0.03] text-[12px] font-semibold text-white">
            Sign Up
          </button>
        </div>

        <div className="mt-8 border-y border-white/[0.07] py-3">
          {primaryItems.map(({ label, href, Icon }) => (
            <Link key={label} href={href} onClick={onClose} className="flex h-[45px] items-center gap-3 text-[12px] text-white/86">
              <Icon className="h-[17px] w-[17px] text-white/72" />
              <span className="flex-1">{label}</span>
              <ChevronRight className="h-4 w-4 text-green" />
            </Link>
          ))}
        </div>

        <div className="mt-4">
          {supportItems.map(({ label, href, Icon }) => (
            <Link key={label} href={href} onClick={onClose} className="flex h-[43px] items-center gap-3 text-[12px] text-white/72">
              <Icon className="h-[16px] w-[16px]" />
              <span className="flex-1">{label}</span>
            </Link>
          ))}
        </div>

        <UnlockPredictionButton
          label="Unlock premium access"
          className="mt-auto block w-full rounded-[10px] border border-white/[0.08] bg-[#071522] p-4 text-left transition hover:border-gold/35 hover:bg-[#091a2a]"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#F2C56B]/10 text-gold">
              <Lock className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold">Go Pro</div>
              <div className="mt-1 text-[10.5px] leading-[1.35] text-white/55">Unlock all reports and advanced features</div>
            </div>
            <ChevronRight className="h-4 w-4 text-white/45" />
          </div>
        </UnlockPredictionButton>
      </div>
    </div>
  );
}
