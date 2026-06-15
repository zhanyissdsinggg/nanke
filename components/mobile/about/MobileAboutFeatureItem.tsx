import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

export function MobileAboutFeatureItem({
  title,
  body,
  Icon,
}: {
  title: string;
  body: string;
  Icon: LucideIcon;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-[14px] border border-white/[0.10] bg-[#071522]/92 px-4 py-3.5">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-green/28 bg-green/10 text-green">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[16px] font-bold text-white">{title}</h2>
        <p className="mt-1 text-[12px] leading-[1.45] text-white/62">{body}</p>
      </div>
      <ArrowRight className="h-5 w-5 shrink-0 text-green" />
    </div>
  );
}
