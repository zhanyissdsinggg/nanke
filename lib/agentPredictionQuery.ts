import { getWorldCupTeam } from "@/lib/teamRegistry";

export const defaultAgentPredictionQuery = "Predict Argentina vs Algeria opening World Cup 2026 match using current sources";

function normalizeMatchSide(value: string) {
  const trimmed = value.trim();
  const team = getWorldCupTeam(trimmed);
  return team?.name ?? trimmed;
}

export function buildAgentPredictionQuery(matchParam: string | null | undefined) {
  if (!matchParam) {
    return defaultAgentPredictionQuery;
  }

  const parts = matchParam.split(/\s+vs\s+/i).map(normalizeMatchSide).filter(Boolean);
  if (parts.length !== 2) {
    return `Predict ${matchParam.trim()} with current sources`;
  }

  return `Predict ${parts[0]} vs ${parts[1]} with current sources`;
}

export function getCurrentNextPath(fallback = "/ai-predictions") {
  if (typeof window === "undefined") {
    return fallback;
  }

  return `${window.location.pathname}${window.location.search}`;
}
