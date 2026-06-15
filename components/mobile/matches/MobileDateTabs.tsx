import { FeedbackButton } from "@/components/FeedbackButton";
import { matchDateTabs } from "@/lib/siteData";

export function MobileDateTabs({ onSelect }: { onSelect?: (label: string) => void }) {
  return (
    <div className="relative grid grid-cols-4 items-end gap-3">
      {matchDateTabs.slice(0, 4).map((tab) => (
        <FeedbackButton
          key={tab.label}
          message={`${tab.label} schedule selected.`}
          onClick={(event) => {
            event.preventDefault();
            onSelect?.(tab.label);
          }}
          className={`relative h-[43px] rounded-[14px] text-[14px] font-bold ${
            tab.active ? "bg-green text-white shadow-[0_14px_24px_rgba(22,199,132,0.24)]" : "text-white/72"
          }`}
        >
          {tab.label}
          {tab.active ? <span className="absolute left-1/2 top-[56px] h-[4px] w-[70%] -translate-x-1/2 rounded-full bg-green" /> : null}
        </FeedbackButton>
      ))}
    </div>
  );
}
