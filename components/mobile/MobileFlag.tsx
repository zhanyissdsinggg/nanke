/* eslint-disable @next/next/no-img-element */
import Image from "next/image";

import { getTeamFlagUrl } from "@/lib/teamRegistry";

const localFlagByCode: Record<string, string> = {
  ARG: "/assets/flags/flag-argentina.png",
  ALG: "/assets/flags/alg.svg",
  MEX: "/assets/flags/flag-mexico.png",
  FRA: "/assets/flags/flag-france.png",
  AUS: "/assets/flags/flag-australia.png",
  ESP: "/assets/flags/flag-spain.png",
  GER: "/assets/flags/flag-germany.png",
  BRA: "/assets/flags/flag-brazil.png",
  SRB: "/assets/flags/flag-serbia.png",
  POR: "/assets/flags/flag-portugal.png",
  GHA: "/assets/flags/flag-ghana.png",
  ENG: "/assets/secondary-pages/flags/flag-england.png",
  SWE: "/assets/secondary-pages/flags/flag-sweden.png",
  NED: "/assets/secondary-pages/flags/flag-netherlands.png",
  CRO: "/assets/secondary-pages/flags/flag-croatia.png",
};

export function MobileFlag({ code, size = 34 }: { code: string; size?: number }) {
  const normalizedCode = code.trim().toUpperCase();
  const src = localFlagByCode[normalizedCode] ?? getTeamFlagUrl(normalizedCode);
  const usesRemoteFlag = src?.startsWith("http") || src?.endsWith(".svg");
  const imageFrameClass = "absolute inset-0 h-full w-full";

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white/8 shadow-[0_10px_24px_rgba(0,0,0,0.28)]"
      style={{ width: size, height: size }}
      aria-label={`${normalizedCode} flag`}
    >
      {src && usesRemoteFlag ? (
        <img
          src={src}
          alt={`${normalizedCode} flag`}
          className={`${imageFrameClass} max-w-none object-cover object-center`}
          loading="lazy"
        />
      ) : null}
      {src && !usesRemoteFlag ? (
        <span className={imageFrameClass}>
          <Image src={src} alt={`${normalizedCode} flag`} fill sizes={`${size}px`} className="object-contain object-center" />
        </span>
      ) : null}
      {!src ? <span className="text-[10px] font-semibold text-white">{normalizedCode}</span> : null}
    </span>
  );
}
