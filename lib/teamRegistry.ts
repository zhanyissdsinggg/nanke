import worldCupTeams from "@/data/worldcup-teams-2026.json";

export type WorldCupTeam = {
  fifaCode: string;
  name: string;
  iso2: string;
  emoji: string;
  confederation: string;
  flagUrl: string;
  fallbackFlagUrl?: string;
};

export type TeamBadgeData = {
  code: string;
  name: string;
  flag: string;
  flagUrl: string;
  fallbackFlagUrl?: string;
  fifaRank: string;
};

const aliases: Record<string, string> = {
  "bosnia": "BIH",
  "bosnia and herzegovina": "BIH",
  "bosnia herzegovina": "BIH",
  "cape verde": "CPV",
  "cabo verde": "CPV",
  "congo dr": "COD",
  "democratic republic of congo": "COD",
  "dr congo": "COD",
  "ivory coast": "CIV",
  "cote divoire": "CIV",
  "cote d ivoire": "CIV",
  "cote d'ivoire": "CIV",
  "curacao": "CUW",
  "czech republic": "CZE",
  "czechia": "CZE",
  "iran": "IRN",
  "iran islamic republic": "IRN",
  "korea republic": "KOR",
  "south korea": "KOR",
  "holland": "NED",
  "saudi arabia": "KSA",
  "south africa": "RSA",
  "turkey": "TUR",
  "turkiye": "TUR",
  "türkiye": "TUR",
  "united states": "USA",
  "united states of america": "USA",
  "usa": "USA",
  "usmnt": "USA",
};

export const worldCupTeamRegistry = worldCupTeams as WorldCupTeam[];

function normalizeTeamKey(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const teamLookup = new Map<string, WorldCupTeam>();

for (const team of worldCupTeamRegistry) {
  teamLookup.set(team.fifaCode.toUpperCase(), team);
  teamLookup.set(normalizeTeamKey(team.fifaCode), team);
  teamLookup.set(normalizeTeamKey(team.name), team);
}

for (const [alias, code] of Object.entries(aliases)) {
  const team = teamLookup.get(code);
  if (team) {
    teamLookup.set(normalizeTeamKey(alias), team);
  }
}

export function getWorldCupTeam(value: string | undefined | null) {
  if (!value) {
    return undefined;
  }

  const direct = teamLookup.get(value.trim().toUpperCase());
  return direct ?? teamLookup.get(normalizeTeamKey(value));
}

export function getTeamFlagUrl(codeOrName: string) {
  return getWorldCupTeam(codeOrName)?.flagUrl;
}

export function buildTeamBadge(codeOrName: string, fifaRank = "FIFA NR"): TeamBadgeData {
  const team = getWorldCupTeam(codeOrName);

  if (!team) {
    return {
      code: codeOrName.toUpperCase(),
      name: codeOrName,
      flag: codeOrName.toUpperCase(),
      flagUrl: "",
      fifaRank,
    };
  }

  return {
    code: team.fifaCode,
    name: team.name,
    flag: team.emoji,
    flagUrl: team.flagUrl,
    fallbackFlagUrl: team.fallbackFlagUrl,
    fifaRank,
  };
}
