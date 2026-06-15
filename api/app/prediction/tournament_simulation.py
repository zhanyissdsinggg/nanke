from __future__ import annotations

import random
from dataclasses import dataclass
from math import exp, factorial


@dataclass(frozen=True)
class MatchStrength:
    team: str
    expected_goals_for: float
    expected_goals_against: float
    elo: float


@dataclass(frozen=True)
class TournamentSimulationResult:
    champion_probabilities: dict[str, float]
    round_probabilities: dict[str, dict[str, float]]


@dataclass(frozen=True)
class OutcomeProbabilities:
    home_win: float
    draw: float
    away_win: float


def dixon_coles_score_matrix(
    home_expected_goals: float,
    away_expected_goals: float,
    *,
    rho: float = -0.08,
    max_goals: int = 6,
) -> dict[tuple[int, int], float]:
    scores: dict[tuple[int, int], float] = {}
    for home_goals in range(max_goals + 1):
        for away_goals in range(max_goals + 1):
            probability = _poisson(home_goals, home_expected_goals) * _poisson(away_goals, away_expected_goals)
            probability *= _dixon_coles_low_score_adjustment(
                home_goals,
                away_goals,
                home_expected_goals,
                away_expected_goals,
                rho,
            )
            scores[(home_goals, away_goals)] = max(0.0, probability)

    total = sum(scores.values())
    if total <= 0:
        fallback = 1 / len(scores)
        return {score: fallback for score in scores}
    return {score: probability / total for score, probability in scores.items()}


def outcome_probabilities_from_score_matrix(score_matrix: dict[tuple[int, int], float]) -> OutcomeProbabilities:
    home_win = sum(probability for (home_goals, away_goals), probability in score_matrix.items() if home_goals > away_goals)
    draw = sum(probability for (home_goals, away_goals), probability in score_matrix.items() if home_goals == away_goals)
    away_win = sum(probability for (home_goals, away_goals), probability in score_matrix.items() if home_goals < away_goals)
    total = home_win + draw + away_win
    if total <= 0:
        return OutcomeProbabilities(home_win=1 / 3, draw=1 / 3, away_win=1 / 3)
    return OutcomeProbabilities(home_win=home_win / total, draw=draw / total, away_win=away_win / total)


def simulate_world_cup_bracket(
    teams: list[MatchStrength],
    *,
    simulations: int = 1000,
    seed: int | None = None,
    rho: float = -0.08,
) -> TournamentSimulationResult:
    if len(teams) < 2 or len(teams) % 2 != 0:
        raise ValueError("teams must contain an even number of entries")
    if simulations <= 0:
        raise ValueError("simulations must be positive")

    rng = random.Random(seed)
    champion_counts = {team.team: 0 for team in teams}
    final_counts = {team.team: 0 for team in teams}

    for _ in range(simulations):
        finalists = []
        for index in range(0, len(teams), 2):
            winner = _simulate_match(teams[index], teams[index + 1], rng=rng, rho=rho)
            finalists.append(winner)
            final_counts[winner.team] += 1

        champion = _play_round(finalists, rng=rng, rho=rho)
        champion_counts[champion.team] += 1

    return TournamentSimulationResult(
        champion_probabilities={team: count / simulations for team, count in champion_counts.items()},
        round_probabilities={
            "final": {team: count / simulations for team, count in final_counts.items()},
        },
    )


def _play_round(teams: list[MatchStrength], *, rng: random.Random, rho: float) -> MatchStrength:
    current = teams
    while len(current) > 1:
        winners = []
        for index in range(0, len(current), 2):
            winners.append(_simulate_match(current[index], current[index + 1], rng=rng, rho=rho))
        current = winners
    return current[0]


def _simulate_match(
    home: MatchStrength,
    away: MatchStrength,
    *,
    rng: random.Random,
    rho: float,
) -> MatchStrength:
    home_xg = _match_expected_goals(home, away)
    away_xg = _match_expected_goals(away, home)
    score_matrix = dixon_coles_score_matrix(home_xg, away_xg, rho=rho)
    probabilities = outcome_probabilities_from_score_matrix(score_matrix)

    home_tiebreak = 1 / (1 + 10 ** ((away.elo - home.elo) / 400))
    draw_to_home = probabilities.draw * home_tiebreak
    draw_to_away = probabilities.draw - draw_to_home
    pick = rng.random()
    if pick < probabilities.home_win + draw_to_home:
        return home
    if pick < probabilities.home_win + probabilities.draw + probabilities.away_win - draw_to_away:
        return away
    return away


def _match_expected_goals(team: MatchStrength, opponent: MatchStrength) -> float:
    attack = max(team.expected_goals_for, 0.2)
    opponent_defense = max(opponent.expected_goals_against, 0.2)
    elo_factor = 1 + max(min((team.elo - opponent.elo) / 1000, 0.25), -0.25)
    return max(0.2, ((attack + opponent_defense) / 2) * elo_factor)


def _dixon_coles_low_score_adjustment(
    home_goals: int,
    away_goals: int,
    home_expected_goals: float,
    away_expected_goals: float,
    rho: float,
) -> float:
    if home_goals == 0 and away_goals == 0:
        return 1 - home_expected_goals * away_expected_goals * rho
    if home_goals == 0 and away_goals == 1:
        return 1 + home_expected_goals * rho
    if home_goals == 1 and away_goals == 0:
        return 1 + away_expected_goals * rho
    if home_goals == 1 and away_goals == 1:
        return 1 - rho
    return 1.0


def _poisson(goals: int, lam: float) -> float:
    bounded_lam = max(lam, 0.01)
    return exp(-bounded_lam) * (bounded_lam**goals) / factorial(goals)
