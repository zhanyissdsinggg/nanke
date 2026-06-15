"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getStoredAuthToken } from "@/lib/apiClient";

type HeaderAuthActionsProps = {
  variant: "home" | "site" | "secondary";
  onOpenAuth?: (mode: "login" | "signup") => void;
};

export function HeaderAuthActions({ variant, onOpenAuth }: HeaderAuthActionsProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsAuthenticated(Boolean(getStoredAuthToken()));
  }, []);

  if (variant === "home") {
    return (
      <div className="hidden items-center justify-end gap-2 min-[820px]:flex">
        {isAuthenticated ? (
          <Link
            href="/account"
            className="min-w-[84px] rounded-[6px] bg-green px-3.5 py-[0.72rem] text-center text-[12px] font-semibold leading-none text-white transition hover:bg-[#13b575] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111D] min-[980px]:text-[13px]"
          >
            Account
          </Link>
        ) : (
          <>
            <button
              type="button"
              className="min-w-[72px] rounded-[6px] border border-white/[0.28] px-3.5 py-[0.72rem] text-[12px] font-semibold leading-none text-white transition hover:border-white/[0.42] hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111D] min-[980px]:text-[13px]"
              onClick={() => onOpenAuth?.("login")}
            >
              Log In
            </button>
            <button
              type="button"
              className="min-w-[84px] rounded-[6px] bg-green px-3.5 py-[0.72rem] text-[12px] font-semibold leading-none text-white transition hover:bg-[#13b575] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111D] min-[980px]:text-[13px]"
              onClick={() => onOpenAuth?.("signup")}
            >
              Sign Up
            </button>
          </>
        )}
      </div>
    );
  }

  if (variant === "site") {
    return (
      <div className="hidden items-center justify-end gap-2 min-[820px]:flex">
        {isAuthenticated ? (
          <Link href="/account" className="inline-flex min-w-[76px] items-center justify-center rounded-[5px] bg-green px-3 py-[0.62rem] text-[11.5px] font-semibold leading-none text-white transition hover:bg-[#13b575] min-[980px]:text-[12px]">
            Account
          </Link>
        ) : (
          <>
            <Link href="/login" className="inline-flex min-w-[66px] items-center justify-center rounded-[5px] border border-white/[0.28] bg-transparent px-3 py-[0.62rem] text-[11.5px] font-semibold leading-none text-white transition hover:border-white/[0.42] hover:bg-white/5 min-[980px]:text-[12px]">
              Log In
            </Link>
            <Link href="/signup" className="inline-flex min-w-[76px] items-center justify-center rounded-[5px] bg-green px-3 py-[0.62rem] text-[11.5px] font-semibold leading-none text-white transition hover:bg-[#13b575] min-[980px]:text-[12px]">
              Sign Up
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-2.5">
      {isAuthenticated ? (
        <Link href="/account" className="inline-flex h-9 items-center rounded-[5px] bg-green px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_rgba(22,199,132,0.22)] transition hover:bg-[#13b575]">
          Account
        </Link>
      ) : (
        <>
          <Link href="/login" className="hidden h-9 items-center px-3 text-[12px] font-semibold text-white/86 transition hover:text-white sm:inline-flex">
            Sign In
          </Link>
          <Link href="/signup" className="inline-flex h-9 items-center rounded-[5px] bg-green px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_rgba(22,199,132,0.22)] transition hover:bg-[#13b575]">
            Sign Up
          </Link>
        </>
      )}
    </div>
  );
}
