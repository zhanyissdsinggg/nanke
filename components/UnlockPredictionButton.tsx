"use client";

import type { ReactNode } from "react";

import { getPremiumUnlockHref } from "@/lib/premiumAccess";

export function UnlockPredictionButton({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className: string;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={className}
      onClick={() => {
        window.location.assign(getPremiumUnlockHref());
      }}
    >
      {children}
    </button>
  );
}
