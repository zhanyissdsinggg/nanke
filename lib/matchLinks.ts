type MatchCodes = {
  home: { code: string };
  away: { code: string };
};

export function predictionQueryHref(match: MatchCodes) {
  const query = `${match.home.code} vs ${match.away.code}`;
  return `/ai-predictions?match=${encodeURIComponent(query)}`;
}
