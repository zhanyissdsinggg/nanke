import { FeedbackButton } from "@/components/FeedbackButton";

const tabs = ["Overview", "Teams", "Players", "Matches", "Advanced"];

export function MobileStatsTabs({ onSelect }: { onSelect?: (tab: string) => void }) {
  return (
    <div className="grid grid-cols-5 gap-0 border-b border-white/[0.08]">
      {tabs.map((tab, index) => (
        <FeedbackButton
          key={tab}
          message={`${tab} stats tab selected.`}
          onClick={(event) => {
            event.preventDefault();
            onSelect?.(tab);
          }}
          className={`relative h-11 min-w-0 rounded-none border-b-[3px] px-0.5 text-[12px] font-medium ${
            index === 0 ? "border-green text-green" : "border-transparent text-white/56"
          }`}
        >
          {tab}
        </FeedbackButton>
      ))}
    </div>
  );
}
