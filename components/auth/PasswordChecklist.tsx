import { CheckCircle2 } from "lucide-react";

const items = ["8+ characters", "One number", "One uppercase"];

export function PasswordChecklist() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 text-[11px] font-medium text-white/72">
      {items.map((item) => (
        <span key={item} className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#16C784]" />
          {item}
        </span>
      ))}
    </div>
  );
}
