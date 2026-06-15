"use client";

import { X } from "lucide-react";

import { AuthEmbeddedPanel } from "./AuthEmbeddedPanel";

export function EmbeddedAuthModal({
  mode,
  onClose,
  onModeChange,
}: {
  mode: "login" | "signup";
  onClose: () => void;
  onModeChange: (mode: "login" | "signup") => void;
}) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#020b12]/58 px-4 py-6 backdrop-blur-[5px]">
      <button type="button" aria-label="Close login modal" className="absolute inset-0 cursor-default" onClick={onClose} />
      <div className="relative w-full max-w-[940px]">
        <button
          type="button"
          aria-label="Close"
          className="absolute -right-3 -top-3 z-[2] inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#0b1b2a] text-white/70 shadow-[0_14px_30px_rgba(0,0,0,0.32)] transition hover:text-white"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </button>
        <AuthEmbeddedPanel mode={mode} onModeChange={onModeChange} />
      </div>
    </div>
  );
}
