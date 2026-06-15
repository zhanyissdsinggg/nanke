"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { SocialShareButtons } from "@/components/SocialShareButtons";
import { emitSiteToast } from "@/components/ToastHost";
import { subscribeNewsletter } from "@/lib/apiClient";

const footerColumns = [
  { title: "Product", links: ["Live Center", "AI Predictions", "Pro Reports", "Stats"] },
  { title: "Company", links: ["About Us", "Careers", "Blog", "Contact"] },
  { title: "Resources", links: ["Help Center", "Privacy Policy", "Terms of Service"] },
];

const socialIcons = [
  { label: "X", src: "/assets/live-center/icons/social/x.svg" },
  { label: "Instagram", src: "/assets/live-center/icons/social/instagram.svg" },
  { label: "YouTube", src: "/assets/live-center/icons/social/youtube.svg" },
  { label: "LinkedIn", src: "/assets/live-center/icons/social/linkedin.svg" },
];

const footerHrefByLabel: Record<string, string> = {
  "Live Center": "/live/brazil-vs-sweden",
  "AI Predictions": "/ai-predictions",
  "Pro Reports": "/pro-reports",
  Stats: "/stats",
  "About Us": "/about",
  Careers: "/careers",
  Blog: "/blog",
  Contact: "/contact",
  "Help Center": "/help",
  "Privacy Policy": "/privacy",
  "Terms of Service": "/terms",
};

export function LiveCenterFooter() {
  const emailRef = useRef<HTMLInputElement>(null);

  return (
    <footer className="bg-[#02101c] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[1.2fr_1.7fr_1fr]">
        <div>
          <Image src="/assets/live-center/logos/world-cup-match-intelligence-logo.svg" alt="World Cup Match Intelligence" width={190} height={42} className="h-[42px] w-[190px]" />
          <p className="mt-4 max-w-[240px] text-[13px] leading-[1.58] text-white/62">AI-powered insights for the world&apos;s biggest moments.</p>
          <SocialShareButtons icons={socialIcons} className="mt-5" />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-[13px] font-bold text-white">{column.title}</h3>
              <ul className="mt-4 space-y-2.5 text-[12px] text-white/62">
                {column.links.map((link) => (
                  <li key={link}>
                    <Link href={footerHrefByLabel[link] ?? "/"} className="inline-flex min-h-7 items-center transition hover:text-white">
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div>
          <h3 className="text-[13px] font-bold text-white">Newsletter</h3>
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
                subscribeNewsletter(email, "live-center-footer")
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
