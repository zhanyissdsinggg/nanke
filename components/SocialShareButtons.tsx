"use client";

import Image from "next/image";
import { useState } from "react";

type SocialIcon = {
  label: string;
  src: string;
};

const shareText = "World Cup Match Intelligence - AI-powered World Cup predictions, live insights, and premium match analysis.";

function getShareUrl() {
  const url = new URL(window.location.href);
  url.hash = "";
  return url.toString();
}

function openShareUrl(url: string) {
  window.location.href = url;
}

export function SocialShareButtons({ icons, className = "" }: { icons: SocialIcon[]; className?: string }) {
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  async function copyShareLink(label: string) {
    const url = getShareUrl();
    const payload = `${shareText} ${url}`;

    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      const input = document.createElement("textarea");
      input.value = payload;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }

    setCopiedLabel(label);
    window.setTimeout(() => setCopiedLabel(null), 1600);
  }

  async function handleShare(label: string) {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(shareText);

    if (label === "X") {
      openShareUrl(`https://twitter.com/intent/tweet?url=${url}&text=${text}`);
      return;
    }

    if (label === "LinkedIn") {
      openShareUrl(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`);
      return;
    }

    await copyShareLink(label);
  }

  return (
    <div className={`relative flex items-center gap-2.5 ${className}`}>
      {icons.map((item) => (
        <button
          key={item.label}
          type="button"
          aria-label={`Share on ${item.label}`}
          title={`Share on ${item.label}`}
          className="inline-flex h-[24px] w-[24px] items-center justify-center opacity-78 transition hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030c16]"
          onClick={() => void handleShare(item.label)}
        >
          <Image src={item.src} alt="" width={24} height={24} className="h-[22px] w-[22px]" />
        </button>
      ))}

      {copiedLabel ? (
        <span className="absolute left-0 top-[calc(100%+8px)] whitespace-nowrap rounded-[5px] border border-white/10 bg-[#081827] px-2 py-1 text-[10px] font-medium text-white/78 shadow-[0_8px_18px_rgba(0,0,0,0.22)]">
          Share link copied
        </span>
      ) : null}
    </div>
  );
}
