/* eslint-disable @next/next/no-img-element */
import Image from "next/image";

import { getTeamFlagUrl } from "@/lib/teamRegistry";

export function TeamFlagPng({
  code,
  sizeClass = "h-10 w-10",
  ringClassName = "",
}: {
  code: string;
  sizeClass?: string;
  ringClassName?: string;
}) {
  const src = getTeamFlagUrl(code);
  const usesRemoteFlag = src?.startsWith("http") || src?.endsWith(".svg");
  const imageFrameClass = "absolute left-1/2 top-1/2 h-[112%] w-[112%] -translate-x-1/2 -translate-y-1/2";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/[0.18] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.22)] ${sizeClass} ${ringClassName}`}
      aria-label={`${code} flag`}
    >
      {src && usesRemoteFlag ? (
        <img
          src={src}
          alt={`${code} flag`}
          className={`${imageFrameClass} max-w-none object-cover object-center`}
          loading="lazy"
        />
      ) : null}
      {src && !usesRemoteFlag ? (
        <span className={imageFrameClass}>
          <Image src={src} alt={`${code} flag`} fill sizes="64px" className="object-cover object-center" />
        </span>
      ) : null}
      {!src ? <span className="text-xs font-semibold text-[#0B1520]">{code}</span> : null}
    </span>
  );
}
