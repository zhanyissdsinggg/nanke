"use client";

import Link from "next/link";
import { useState } from "react";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { createCheckoutSession, getStoredAuthToken } from "@/lib/apiClient";

export default function CheckoutPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleCheckout() {
    if (isSubmitting) {
      return;
    }

    if (!getStoredAuthToken()) {
      window.location.assign(`/login?next=${encodeURIComponent("/checkout?product=premium-predictions")}`);
      return;
    }

    setIsSubmitting(true);
    createCheckoutSession("subscription_plan")
      .then((session) => {
        window.location.assign(session.checkout_url);
      })
      .catch(() => {
        emitSiteToast("Could not start checkout. Please try again.");
        setIsSubmitting(false);
      });
  }

  return (
    <main className="min-h-screen bg-[#020B12] px-5 py-10 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[960px] items-center justify-center">
        <section className="w-full overflow-hidden rounded-[22px] border border-white/[0.10] bg-[linear-gradient(180deg,rgba(7,21,34,0.96),rgba(3,12,22,0.98))] shadow-[0_32px_90px_rgba(0,0,0,0.42)]">
          <div className="grid gap-0 md:grid-cols-[1fr_390px]">
            <div className="p-7 sm:p-9">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-green/30 bg-green/10 text-green">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="mt-5 text-[32px] font-black leading-tight tracking-[-0.03em]">Unlock Premium Predictions</h1>
              <p className="mt-3 max-w-[520px] text-[14px] leading-6 text-white/68">
                Complete checkout to access locked prediction rows, premium reports, model notes, and match intelligence tools.
              </p>

              <div className="mt-7 grid gap-3">
                {["Full Prediction Board access", "Locked match reports", "Advanced confidence and risk signals"].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-[12px] border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-[13px] font-semibold text-white/82">
                    <ShieldCheck className="h-4 w-4 text-green" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <aside className="border-t border-white/[0.08] bg-white/[0.035] p-7 sm:p-9 md:border-l md:border-t-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-green">Premium Access</div>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-[42px] font-black leading-none">$19</span>
                <span className="pb-1 text-[13px] font-semibold text-white/58">one-time unlock</span>
              </div>
              <div className="mt-3 rounded-[12px] border border-white/[0.10] bg-white/[0.04] px-4 py-3 text-[13px] leading-6 text-white/72">
                Log in or create an account to continue checkout.
              </div>
              <FeedbackButton
                message="Starting secure checkout."
                disabled={isSubmitting}
                onClick={(event) => {
                  event.preventDefault();
                  handleCheckout();
                }}
                className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-green text-[13px] font-black text-white shadow-[0_18px_34px_rgba(22,199,132,0.22)]"
              >
                <CreditCard className="h-4 w-4" />
                {isSubmitting ? "Starting checkout..." : "Continue to Payment"}
              </FeedbackButton>
              <Link href="/ai-predictions" className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[12px] border border-white/[0.12] text-[13px] font-bold text-white/76 transition hover:bg-white/[0.05]">
                Back to Predictions
              </Link>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
