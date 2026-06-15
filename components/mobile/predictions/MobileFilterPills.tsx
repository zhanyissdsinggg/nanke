import { FeedbackButton } from "@/components/FeedbackButton";

export function MobileFilterPills({ onSelect }: { onSelect?: (scope: "all" | "group") => void }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <FeedbackButton
        message="All Matches prediction filter selected."
        onClick={(event) => {
          event.preventDefault();
          onSelect?.("all");
        }}
        className="inline-flex h-[48px] items-center justify-center rounded-[9px] border border-green bg-[#071522] text-[15px] font-bold text-green"
      >
        All Matches
      </FeedbackButton>
      <FeedbackButton
        message="Group Stage prediction filter selected."
        onClick={(event) => {
          event.preventDefault();
          onSelect?.("group");
        }}
        className="inline-flex h-[48px] items-center justify-center rounded-[9px] border border-white/[0.12] bg-[#071522] text-[15px] font-medium text-white/72"
      >
        Group Stage
      </FeedbackButton>
    </div>
  );
}
