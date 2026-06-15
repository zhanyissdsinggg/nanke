"use client";

import { useEffect, useRef, useState } from "react";

type ToastPayload = {
  message: string;
};

export const siteToastEventName = "site-toast";

export function emitSiteToast(message: string) {
  window.dispatchEvent(new CustomEvent<ToastPayload>(siteToastEventName, { detail: { message } }));
}

export function ToastHost() {
  const [message, setMessage] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    function handleToast(event: Event) {
      const nextMessage = (event as CustomEvent<ToastPayload>).detail?.message;
      if (!nextMessage) {
        return;
      }

      setMessage(nextMessage);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => setMessage(null), 1800);
    }

    window.addEventListener(siteToastEventName, handleToast);

    return () => {
      window.removeEventListener(siteToastEventName, handleToast);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!message) {
    return null;
  }

  return (
    <div className="fixed bottom-[84px] right-5 z-[120] max-w-[min(320px,calc(100vw-40px))] rounded-[8px] border border-white/10 bg-[#071522] px-4 py-3 text-[12px] font-medium text-white shadow-[0_16px_36px_rgba(0,0,0,0.34)] md:bottom-5">
      {message}
    </div>
  );
}
