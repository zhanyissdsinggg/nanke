"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

type ActionModalProps = {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function ActionModal({ open, onClose, eyebrow, title, description, children }: ActionModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-[rgba(3,12,22,0.76)] backdrop-blur-[6px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-[1] max-h-[calc(100vh-2rem)] w-full max-w-[760px] overflow-hidden rounded-[22px] border border-white/10 bg-[#081827] text-white shadow-[0_30px_80px_rgba(3,12,22,0.42)]"
      >
        <div className="flex items-start justify-between gap-6 border-b border-white/10 px-5 py-5 sm:px-6">
          <div className="min-w-0">
            {eyebrow ? (
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-green">{eyebrow}</div>
            ) : null}
            <h2 className="text-[1.55rem] font-semibold tracking-[-0.04em] text-white">{title}</h2>
            {description ? <p className="mt-2 max-w-[560px] text-[15px] leading-7 text-white/[0.68]">{description}</p> : null}
          </div>
          <button
            type="button"
            aria-label="Close"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/[0.72] transition hover:bg-white/10 hover:text-white"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[calc(100vh-12rem)] overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">{children}</div>
      </div>
    </div>
  );
}
