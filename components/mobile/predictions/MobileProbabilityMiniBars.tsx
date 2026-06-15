export function MobileProbabilityMiniBars({
  homeCode,
  awayCode,
  home,
  draw,
  away,
  locked = false,
}: {
  homeCode: string;
  awayCode: string;
  home: number;
  draw: number;
  away: number;
  locked?: boolean;
}) {
  const total = Math.max(home + draw + away, 1);
  const homeWidth = (home / total) * 100;
  const drawWidth = (draw / total) * 100;
  const probabilityLabel = locked ? "--" : null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-[13px] font-medium text-white/72">
        <span>Win Probability</span>
        <span className="inline-flex items-center gap-3">
          <span className="text-green">
            {homeCode} <span className="ml-1 text-white">{probabilityLabel ?? `${home}%`}</span>
          </span>
          <span className="text-white/62">{probabilityLabel ?? `${draw}%`}</span>
          <span className="text-[#ff4d4d]">
            {awayCode} <span className="ml-1 text-white">{probabilityLabel ?? `${away}%`}</span>
          </span>
        </span>
      </div>
      <div className="flex h-[8px] overflow-hidden rounded-full bg-white/[0.16]">
        {locked ? (
          <span className="w-full bg-white/24" />
        ) : (
          <>
            <span className="bg-green" style={{ width: `${homeWidth}%` }} />
            <span className="bg-white/28" style={{ width: `${drawWidth}%` }} />
            <span className="bg-[#ff4d4d]" style={{ width: `${100 - homeWidth - drawWidth}%` }} />
          </>
        )}
      </div>
    </div>
  );
}
