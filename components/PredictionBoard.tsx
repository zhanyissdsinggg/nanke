import { Info, Lock } from "lucide-react";

import type { PredictionRow } from "@/lib/mockData";
import { UnlockPredictionButton } from "./UnlockPredictionButton";

function ConfidenceBadge({ value, locked = false }: { value: number; locked?: boolean }) {
  return (
    <div
      className="relative mx-auto h-[22px] w-[22px] rounded-full"
      style={{
        background: locked ? "#E5EAF0" : `conic-gradient(#16C784 ${value * 3.6}deg, #E5EAF0 0deg)`,
      }}
    >
      <div className="absolute inset-[2.5px] rounded-full bg-white" />
      <div className="absolute inset-0 flex items-center justify-center text-[6px] font-semibold text-ink">
        {locked ? "--" : `${value}%`}
      </div>
    </div>
  );
}

function ProbabilityBar({ label, value, locked = false }: { label: string; value: number; locked?: boolean }) {
  return (
    <div className="space-y-[2px]">
      <div className="flex items-center justify-between text-[6.75px] font-semibold uppercase tracking-[0.06em] text-muted sm:text-[7px] sm:tracking-[0.08em]">
        <span>{label}</span>
        <span>{locked ? "--" : `${value}%`}</span>
      </div>
      <div className="h-[2.5px] rounded-full bg-[#EAF0F6]">
        <div className={`h-full rounded-full ${locked ? "bg-[#DCE5EE]" : "bg-gradient-to-r from-teal to-green"}`} style={{ width: locked ? "100%" : `${value}%` }} />
      </div>
    </div>
  );
}

export function PredictionBoard({
  rows,
  onOpenReport,
}: {
  rows: PredictionRow[];
  onOpenReport: (row: PredictionRow) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-[8px] border border-[#E5EAF0] bg-white shadow-[0_8px_22px_rgba(8,24,39,0.04)]">
      <table className="w-full min-w-[584px] border-collapse bg-white sm:min-w-[760px] lg:min-w-[900px]">
        <thead className="bg-[#FBFCFE]">
          <tr className="text-left text-[7.25px] font-semibold uppercase tracking-[0.1em] text-muted sm:text-[7.75px]">
            <th className="w-[106px] px-1 py-0.5 sm:w-[132px] sm:px-2.5 sm:py-0.5" rowSpan={2}>
              Match
            </th>
            <th className="w-[54px] px-1 py-0.5 sm:w-[82px] sm:px-2.5 sm:py-0.5" rowSpan={2}>
              <span className="inline-flex items-center gap-1">
                Watch Score
                <Info className="h-[9px] w-[9px] sm:h-[10px] sm:w-[10px]" />
              </span>
            </th>
            <th className="w-[46px] px-1 py-0.5 sm:w-[72px] sm:px-2.5 sm:py-0.5" rowSpan={2}>
              AI Lean
            </th>
            <th className="px-1.5 py-0.5 text-center sm:px-2.5 sm:py-0.5" colSpan={3}>
              Win Probability
            </th>
            <th className="w-[48px] px-1 py-0.5 text-center sm:w-[78px] sm:px-2.5 sm:py-0.5" rowSpan={2}>
              Confidence
            </th>
            <th className="w-[54px] px-1 py-0.5 sm:w-[84px] sm:px-2.5 sm:py-0.5" rowSpan={2}>
              Upset Risk
            </th>
            <th className="w-[56px] px-1 py-0.5 sm:w-[86px] sm:px-2.5 sm:py-0.5" rowSpan={2}>
              Goal Potential
            </th>
            <th className="w-[40px] px-1 py-0.5 text-center sm:w-[60px] sm:px-2.5 sm:py-0.5" rowSpan={2}>
              Report
            </th>
          </tr>
          <tr className="text-left text-[7.25px] font-semibold uppercase tracking-[0.1em] text-muted sm:text-[7.75px]">
            <th className="px-1.5 pb-0.5 text-center sm:px-2.5 sm:pb-0.5">Home</th>
            <th className="px-1.5 pb-0.5 text-center sm:px-2.5 sm:pb-0.5">Draw</th>
            <th className="px-1.5 pb-0.5 text-center sm:px-2.5 sm:pb-0.5">Away</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const [goalValue, goalQualifier] = row.goalPotential.split(" ");
            const isLocked = row.locked ?? true;
            const lockedCellClass = isLocked ? "blur-[2px] opacity-45 select-none" : "";
            const watchScoreDisplay = isLocked || row.watchScore <= 0 ? "--" : row.watchScore;
            const aiLeanDisplay = isLocked ? "Source check" : row.aiLean;
            const upsetRiskDisplay = isLocked ? "Pending" : row.upsetRisk;
            const goalValueDisplay = isLocked ? "--" : goalValue;
            const goalQualifierDisplay = isLocked ? "Pending" : goalQualifier;

            return (
              <tr key={row.matchLabel} className={`border-t border-line transition hover:bg-[#F9FBFD] ${isLocked ? "bg-[#FBFCFE]" : ""}`}>
                <td className={`px-1 py-0.5 sm:px-2.5 sm:py-0.5 ${lockedCellClass}`}>
                  <div className="text-[9.75px] font-semibold text-ink sm:text-[10.25px]">{row.matchLabel}</div>
                  <div className="mt-[2px] flex items-center gap-1 text-[7.25px] text-muted sm:gap-1.5 sm:text-[7.75px]">
                    <span>{row.time}</span>
                    <span className="h-1 w-1 rounded-full bg-[#C9D3DE]" />
                    <span>{row.group}</span>
                  </div>
                </td>
                <td className={`px-1 py-0.5 sm:px-2.5 sm:py-0.5 ${lockedCellClass}`}>
                  <span className="inline-flex rounded-[5px] bg-green px-[0.32rem] py-[0.16rem] text-[8.25px] font-semibold text-white sm:px-2 sm:text-[9px]">
                    {watchScoreDisplay}
                  </span>
                </td>
                <td className={`px-1 py-0.5 text-[9.75px] font-semibold text-ink sm:px-2.5 sm:py-0.5 sm:text-[10.25px] ${lockedCellClass}`}>{aiLeanDisplay}</td>
                <td className={`px-1 py-0.5 sm:px-2.5 sm:py-0.5 ${lockedCellClass}`}>
                  <ProbabilityBar label="Home" value={row.probabilities.home} locked={isLocked} />
                </td>
                <td className={`px-1 py-0.5 sm:px-2.5 sm:py-0.5 ${lockedCellClass}`}>
                  <ProbabilityBar label="Draw" value={row.probabilities.draw} locked={isLocked} />
                </td>
                <td className={`px-1 py-0.5 sm:px-2.5 sm:py-0.5 ${lockedCellClass}`}>
                  <ProbabilityBar label="Away" value={row.probabilities.away} locked={isLocked} />
                </td>
                <td className={`px-1 py-0.5 text-center sm:px-2.5 sm:py-0.5 ${lockedCellClass}`}>
                  <ConfidenceBadge value={row.confidence} locked={isLocked} />
                </td>
                <td className={`px-1 py-0.5 sm:px-2.5 sm:py-0.5 ${lockedCellClass}`}>
                  <span className={`text-[9px] font-semibold sm:text-[10px] ${row.upsetRisk === "Low" ? "text-green" : "text-[#F79009]"}`}>
                    {upsetRiskDisplay}
                  </span>
                </td>
                <td className={`px-1 py-0.5 text-[8.25px] font-semibold text-ink sm:px-2.5 sm:py-0.5 sm:text-[9.25px] ${lockedCellClass}`}>
                  <span>{goalValueDisplay}</span>
                  <span className="ml-2 text-green">{goalQualifierDisplay}</span>
                </td>
                <td className="px-1 py-0.5 sm:px-2.5 sm:py-0.5">
                  <div className="flex justify-center">
                    {isLocked ? (
                      <UnlockPredictionButton
                        label={`Unlock report for ${row.matchLabel}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#F2C56B]/60 bg-[#FFF8EA] text-gold transition hover:border-[#D9A441] hover:bg-[#FFF3D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C56B] focus-visible:ring-offset-2"
                      >
                        <Lock className="h-3 w-3" />
                      </UnlockPredictionButton>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Open report for ${row.matchLabel}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#E5EAF0] text-gold transition hover:border-[#F2C56B] hover:bg-[#FFF8EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C56B] focus-visible:ring-offset-2"
                        onClick={() => onOpenReport(row)}
                      >
                        <Lock className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="grid gap-1 border-t border-[#EEF2F6] px-3 py-1 text-[7.5px] text-muted sm:px-4 sm:py-1 sm:text-[8.5px] md:grid-cols-3 md:gap-3">
        <span>Watch Score: How much this match is worth watching</span>
        <span>Goal Potential: Expected total goals in match</span>
        <span>Confidence: Model certainty in AI pick</span>
      </div>
    </div>
  );
}
