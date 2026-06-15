import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function AuthRouteFrame({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020B12] px-5 py-10 text-white">
      <Image src="/assets/auth/backgrounds/auth-premium-dark-gradient.png" alt="" fill priority sizes="100vw" className="object-cover opacity-90" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(22,199,132,0.08),transparent_32%),linear-gradient(180deg,rgba(2,11,18,0.32),rgba(2,11,18,0.92))]" />
      <Link href="/" aria-label="World Cup Match Intelligence home" className="absolute left-6 top-6 z-[1] inline-flex items-center">
        <Image src="/assets/auth/logos/world-cup-match-intelligence-logo.svg" alt="World Cup Match Intelligence" width={154} height={40} priority className="h-auto w-[154px]" />
      </Link>
      <div className="relative z-[1] w-full">{children}</div>
    </main>
  );
}
