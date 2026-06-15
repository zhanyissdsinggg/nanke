import type { ReactNode } from "react";

export function PageHero({
  title,
  subtitle,
  badge,
  action,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex min-w-0 flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[1.55rem] font-semibold leading-none tracking-[-0.02em] text-white md:text-[1.72rem]">{title}</h1>
          {badge ? <span className="rounded-full bg-green/[0.15] px-2.5 py-[0.28rem] text-[9.8px] font-semibold text-green">{badge}</span> : null}
        </div>
        <p className="mt-2 max-w-full text-[11.5px] leading-[1.45] text-white/[0.64] md:text-[12px]">{subtitle}</p>
      </div>
      {action ? <div className="w-full min-w-0 self-end pb-[1px] sm:w-auto">{action}</div> : null}
    </div>
  );
}
