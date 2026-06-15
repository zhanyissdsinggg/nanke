/* eslint-disable @next/next/no-img-element */
import Image from "next/image";

import { getTeamFlagUrl } from "@/lib/teamRegistry";

export function FlagBadge({
  code,
  fallback,
  sizeClass,
  innerClassName = "",
}: {
  code: string;
  fallback?: string;
  sizeClass: string;
  innerClassName?: string;
}) {
  const flagPath = getTeamFlagUrl(code);
  const usesRemoteFlag = flagPath?.startsWith("http") || flagPath?.endsWith(".svg");
  const imageFrameClass = "absolute left-1/2 top-1/2 h-[112%] w-[112%] -translate-x-1/2 -translate-y-1/2";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full border border-white/[0.16] bg-white shadow-[0_10px_35px_rgba(3,12,22,0.22)] ${sizeClass} ${innerClassName}`}
      aria-label={`${code} flag`}
    >
      {flagPath ? (
        <span className="absolute inset-0 overflow-hidden rounded-full">
          {usesRemoteFlag ? (
            <img
              src={flagPath}
              alt={`${code} flag`}
              className={`${imageFrameClass} max-w-none object-cover object-center`}
              loading="lazy"
            />
          ) : (
            <span className={imageFrameClass}>
              <Image src={flagPath} alt={`${code} flag`} fill sizes="96px" className="object-cover object-center" />
            </span>
          )}
        </span>
      ) : null}
      <span className={`relative font-semibold text-[#0B1520] ${flagPath ? "opacity-0" : "opacity-100"}`}>
        {fallback ?? code}
      </span>
    </span>
  );
}
