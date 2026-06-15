import type { ReactNode } from "react";

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <div className="w-full max-w-[460px] rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_88%_10%,rgba(120,220,255,0.14),transparent_34%),linear-gradient(180deg,rgba(13,31,48,0.82),rgba(4,13,23,0.72))] px-5 py-5 shadow-[0_32px_80px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.10),inset_0_-1px_0_rgba(22,199,132,0.10)] backdrop-blur-[22px] sm:px-7 sm:py-8 md:px-8">
      <div>
        <h2 className="text-[24px] font-extrabold leading-[1.12] tracking-[-0.04em] text-white md:text-[26px]">{title}</h2>
        <p className="mt-2 text-[13px] leading-5 text-[#91A4B7]">{subtitle}</p>
      </div>
      <div className="mt-5 md:mt-6">{children}</div>
    </div>
  );
}
