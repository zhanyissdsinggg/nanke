import { Activity, Cross, Flag, LocateFixed, Square, Zap } from "lucide-react";
import Image from "next/image";

import { FeedbackButton } from "@/components/FeedbackButton";
import { liveCenterTimeline, type TimelineEvent } from "@/lib/live-center/mockData";

const eventIcons = {
  kickoff: Activity,
  yellow: Square,
  attack: Zap,
  shot: LocateFixed,
  corner: Flag,
  injury: Cross,
};

function TimelineEventRow({ event }: { event: TimelineEvent }) {
  const Icon = eventIcons[event.type];
  const flag = event.team === "home" ? "/assets/live-center/flags/flag-brazil.png" : event.team === "away" ? "/assets/live-center/flags/flag-sweden.png" : null;

  return (
    <div className="grid grid-cols-[54px_18px_1fr] items-stretch gap-0">
      <div className="flex h-[58px] items-center justify-center rounded-[5px] border border-[#E4EAF1] bg-white text-[12px] font-bold text-[#071522]">{event.minute}</div>
      <div className="relative flex justify-center">
        <span className="absolute top-0 h-full w-px bg-[#DDE7F0]" />
        <span className="relative mt-[24px] h-3 w-3 rounded-full bg-green shadow-[0_0_0_4px_rgba(22,199,132,0.12)]" />
      </div>
      <div className="flex min-h-[58px] items-center gap-4 rounded-[5px] border border-[#E4EAF1] bg-white px-4 py-2 shadow-[0_10px_28px_rgba(9,30,54,0.04)]">
        <span className={`${event.type === "yellow" ? "text-[#F4C400]" : event.type === "injury" || event.type === "attack" ? "text-[#EF4444]" : "text-[#071522]"} shrink-0`}>
          <Icon className="h-5 w-5" fill={event.type === "yellow" ? "currentColor" : "none"} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-bold text-[#071522]">{event.title}</div>
          <p className="mt-1 text-[11px] leading-[1.45] text-[#64748B]">{event.detail}</p>
        </div>
        {flag ? (
          <span className="relative hidden h-6 w-6 overflow-hidden rounded-full border border-white bg-white shadow sm:block">
            <Image src={flag} alt="" fill sizes="24px" className="object-cover object-center" />
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function MatchTimeline({ timeline = liveCenterTimeline, onViewFullTimeline }: { timeline?: TimelineEvent[]; onViewFullTimeline: () => void }) {
  return (
    <section className="rounded-[8px] border border-[#E0E7EF] bg-white p-5 shadow-[0_14px_34px_rgba(15,34,56,0.06)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[20px] font-bold text-[#071522]">Match Timeline</h2>
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-green">
          Live Updates
          <span className="h-2 w-2 rounded-full bg-green" />
        </span>
      </div>
      <div className="space-y-2">
        {timeline.map((event) => (
          <TimelineEventRow key={`${event.minute}-${event.title}`} event={event} />
        ))}
      </div>
      <FeedbackButton message="Full match timeline loaded." onClick={(event) => { event.preventDefault(); onViewFullTimeline(); }} className="mt-4 h-9 w-full rounded-[5px] border border-[#E0E7EF] bg-white text-[12px] font-semibold text-[#0B3A4D] transition hover:bg-[#F7FAFD]">
        View Full Timeline
      </FeedbackButton>
    </section>
  );
}
