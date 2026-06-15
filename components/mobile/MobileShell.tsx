"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { EmbeddedAuthModal } from "@/components/auth/EmbeddedAuthModal";
import { emitSiteToast } from "@/components/ToastHost";
import { fetchStatsExport } from "@/lib/apiClient";
import { MobileBottomTabBar } from "./MobileBottomTabBar";
import { MobileHeader } from "./MobileHeader";
import { MobileMenuOverlay } from "./MobileMenuOverlay";

type MobileTab = "home" | "live" | "matches" | "ai" | "reports" | "none";
type HeaderAction = "bell" | "calendar" | "filter" | "search" | "export" | "menu" | "close";

export function MobileShell({
  children,
  activeTab,
  headerAction = "menu",
  headerTitle,
  showBottomTab = true,
  showMoreTab = false,
}: {
  children: ReactNode;
  activeTab: MobileTab;
  headerAction?: HeaderAction;
  headerTitle?: string;
  showBottomTab?: boolean;
  showMoreTab?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup" | null>(null);
  const router = useRouter();

  function openAuth(mode: "login" | "signup") {
    setMenuOpen(false);
    setAuthMode(mode);
  }

  async function exportStatsData() {
    try {
      const exported = await fetchStatsExport();
      const blob = new Blob([JSON.stringify(exported.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "worldcup-stats-export.json";
      anchor.click();
      URL.revokeObjectURL(url);
      emitSiteToast("Stats export downloaded.");
    } catch {
      emitSiteToast("Stats export could not be loaded. Please try again.");
    }
  }

  function handleHeaderAction() {
    if (headerAction === "menu") {
      setMenuOpen(true);
      return;
    }

    if (headerAction === "calendar") {
      router.push("/matches");
      return;
    }

    if (headerAction === "filter") {
      router.push("/ai-predictions");
      return;
    }

    if (headerAction === "search") {
      router.push("/pro-reports");
      return;
    }

    if (headerAction === "bell") {
      router.push("/live");
      return;
    }

    if (headerAction === "export") {
      void exportStatsData();
      return;
    }

    emitSiteToast("Choose a section from the menu.");
  }

  return (
    <div className="h-[100dvh] min-h-screen w-full max-w-[100vw] overflow-hidden bg-[#020b12] text-white md:hidden">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_16%_0%,rgba(22,199,132,0.09),transparent_30%),radial-gradient(circle_at_82%_18%,rgba(58,128,174,0.14),transparent_34%),linear-gradient(180deg,rgba(2,11,18,0.92)_0%,rgba(3,13,22,0.985)_54%,#02070d_100%)]" />
      <div className="fixed inset-0 bg-[url('/assets/mobile-pages/backgrounds/hero-stadium-main.png')] bg-cover bg-center opacity-[0.16]" />
      <div className="fixed inset-0 bg-[linear-gradient(180deg,rgba(2,11,18,0.34),rgba(2,11,18,0.74)_42%,#02070d_100%)]" />
      <div className="relative flex h-full min-h-0 w-full min-w-0 max-w-[100vw] flex-col overflow-hidden">
        <MobileHeader action={headerAction} title={headerTitle} onAction={handleHeaderAction} />
        <main className={`${showBottomTab ? "pb-8" : "pb-10"} mobile-app-scroll min-h-0 w-full max-w-full flex-1 overflow-y-auto overflow-x-hidden overscroll-contain`}>{children}</main>
        {showBottomTab ? <MobileBottomTabBar activeTab={activeTab} showMoreTab={showMoreTab} onMore={() => setMenuOpen(true)} /> : null}
      </div>
      <MobileMenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} onOpenAuth={openAuth} />
      {authMode ? (
        <EmbeddedAuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onModeChange={(mode) => setAuthMode(mode)}
        />
      ) : null}
    </div>
  );
}
