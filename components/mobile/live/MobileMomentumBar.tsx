type MomentumSegment = "green" | "red" | "neutral";

export function MobileMomentumBar({
  segments,
}: {
  segments: MomentumSegment[];
}) {
  const total = Math.max(segments.length, 1);

  return (
    <div>
      <div className="flex items-center justify-between text-[12px] font-medium uppercase tracking-[0.08em] text-white/58">
        <span>Momentum</span>
      </div>
      <div className="relative mt-3">
        <div
          className="grid items-center gap-[4px]"
          style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
        >
          {segments.map((segment, index) => (
            <span
              key={`${segment}-${index}`}
              className={`h-[6px] rounded-full ${
                segment === "green" ? "bg-green shadow-[0_0_10px_rgba(22,199,132,0.55)]" : segment === "red" ? "bg-[#ff4d4d] shadow-[0_0_10px_rgba(255,77,77,0.35)]" : "bg-white/24"
              }`}
            />
          ))}
        </div>
        <span className="absolute left-1/2 top-1/2 h-[12px] w-[12px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 bg-[#071522] shadow-[0_0_0_4px_rgba(255,255,255,0.08)]" />
      </div>
    </div>
  );
}
