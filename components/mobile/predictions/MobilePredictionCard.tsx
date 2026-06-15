import { Lock } from "lucide-react";

import { UnlockPredictionButton } from "@/components/UnlockPredictionButton";
import type { PredictionRow } from "@/lib/mockData";
import { getWorldCupTeam } from "@/lib/teamRegistry";
import { MobileFlag } from "../MobileFlag";
import { MobileProbabilityMiniBars } from "./MobileProbabilityMiniBars";

function firstCode(label: string) {
  return label.split(" vs ")[0] ?? label.slice(0, 3);
}

export function MobilePredictionCard({ row }: { row: PredictionRow }) {
  const homeCode = firstCode(row.matchLabel);
  const awayCode = row.matchLabel.split(" vs ")[1] ?? "TBD";
  const homeName = getWorldCupTeam(homeCode)?.name ?? homeCode;
  const awayName = getWorldCupTeam(awayCode)?.name ?? awayCode;
  const watchScoreDisplay = row.watchScore > 0 ? row.watchScore : "--";
  const confidenceDisplay = row.confidence > 0 ? `${row.confidence}%` : "--";

  return (
    <article className="relative overflow-hidden rounded-[15px] border border-white/[0.10] bg-[#071522]/92 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
      <div className="absolute inset-0 bg-[url('/assets/mobile-pages/backgrounds/dark-stadium-card.png')] bg-cover bg-center opacity-[0.12]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,21,34,0.58),rgba(7,21,34,0.96))]" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="inline-flex rounded-[9px] bg-green/18 px-3 py-1.5 text-[14px] font-bold leading-none text-green">
          {row.time}
        </div>
        <div className="flex items-center gap-2 text-[14px] text-white/72">
          <span>{row.group}</span>
          <UnlockPredictionButton
            label={`Unlock prediction for ${row.matchLabel}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-gold/40 bg-gold/10 text-gold transition hover:bg-gold/16"
          >
            <Lock className="h-4 w-4" />
          </UnlockPredictionButton>
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <MobileFlag code={homeCode} size={56} />
          <div className="min-w-0">
            <div className="text-[27px] font-black leading-none text-white">{homeCode}</div>
            <div className="mt-1 text-[13px] font-medium text-white/70">{homeName}</div>
          </div>
        </div>
        <div className="text-[15px] font-medium uppercase tracking-[0.08em] text-white/64">VS</div>
        <div className="flex min-w-0 items-center justify-end gap-3">
          <div className="min-w-0 text-right">
            <div className="text-[27px] font-black leading-none text-white">{awayCode}</div>
            <div className="mt-1 text-[13px] font-medium text-white/70">{awayName}</div>
          </div>
          <MobileFlag code={awayCode} size={56} />
        </div>
      </div>

      <div className="relative mt-4 grid grid-cols-3 divide-x divide-white/[0.08] rounded-[10px] border border-white/[0.08] bg-white/[0.025] px-2 py-3">
        <div className="px-2 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/68">Watch Score</div>
          <div className="mt-2 text-[18px] font-black leading-none text-green">{watchScoreDisplay}</div>
          <div className="mt-1 text-[11px] text-white/66">{row.watchScore > 0 ? (row.watchScore >= 8 ? "Very High" : "High") : "Pending"}</div>
        </div>
        <div className="px-2 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/68">AI Lean</div>
          <div className="mt-2 text-[18px] font-black leading-none text-green">{row.aiLean}</div>
          <div className="mt-1 text-[11px] text-green">{row.aiLean === "Source check" ? "Pending" : `${row.aiLean === "DRAW" ? "Balanced" : "Strong"} Up`}</div>
        </div>
        <div className="px-2 text-center">
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/68">Confidence</div>
          <div className="mt-2 inline-flex h-10 items-center rounded-full border border-green/28 bg-green/10 px-4 text-[17px] font-black leading-none text-white">
            {confidenceDisplay}
          </div>
          <div className="mt-1 text-[11px] text-white/66">{row.confidence > 0 ? "High" : "Pending"}</div>
        </div>
      </div>

      <div className="relative mt-4">
        <MobileProbabilityMiniBars
          homeCode={homeCode}
          awayCode={awayCode}
          home={row.probabilities.home}
          draw={row.probabilities.draw}
          away={row.probabilities.away}
          locked={row.locked}
        />
      </div>
    </article>
  );
}
