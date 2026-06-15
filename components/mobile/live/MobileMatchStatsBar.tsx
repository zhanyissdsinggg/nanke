export function MobileMatchStatsBar({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const displayValue = value === 0 ? "--" : value;

  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1 px-2">
      <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/55">{label}</div>
      <div className="text-[22px] font-black leading-none text-white">{displayValue}</div>
    </div>
  );
}
