export function MobileStatCard({
  label,
  value,
  note,
  wide = false,
  accent = "green",
}: {
  label: string;
  value: string;
  note: string;
  wide?: boolean;
  accent?: "green" | "yellow" | "red";
}) {
  const iconClass =
    accent === "yellow" ? "border-[#F2C56B]/30 bg-[#F2C56B]/10 text-[#F2C56B]" : accent === "red" ? "border-[#ff4d4d]/30 bg-[#ff4d4d]/10 text-[#ff4d4d]" : "border-green/30 bg-green/10 text-green";

  return (
    <article className={`min-w-0 rounded-[14px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_16px_36px_rgba(0,0,0,0.24)] ${wide ? "col-span-2" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${iconClass}`}>
          <span className="h-4 w-4 rounded-full bg-current/90" />
        </div>
        <div className="min-w-0 text-right">
          <div className="text-[12px] font-medium text-white/62">{label}</div>
          <div className="mt-2 text-[30px] font-black leading-none text-white">{value}</div>
        </div>
      </div>
      <div className="mt-3 text-[12px] text-white/58">{note}</div>
    </article>
  );
}
