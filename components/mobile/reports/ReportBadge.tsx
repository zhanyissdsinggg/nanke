const badgeClassByAccent: Record<string, string> = {
  amber: "border border-green/30 bg-green/12 text-green",
  green: "border border-green/30 bg-green/12 text-green",
  violet: "border border-green/30 bg-green/12 text-green",
  red: "border border-green/30 bg-green/12 text-green",
};

export function ReportBadge({ label, accent }: { label: string; accent: string }) {
  return (
    <span className={`inline-flex items-center rounded-[9px] px-3 py-1.5 text-[13px] font-bold uppercase tracking-[0.04em] ${badgeClassByAccent[accent] ?? "border border-green/30 bg-green/12 text-green"}`}>
      {label}
    </span>
  );
}
