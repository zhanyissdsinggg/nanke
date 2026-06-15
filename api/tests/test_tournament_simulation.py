from app.prediction.tournament_simulation import (
    MatchStrength,
    dixon_coles_score_matrix,
    outcome_probabilities_from_score_matrix,
    simulate_world_cup_bracket,
)


def test_dixon_coles_score_matrix_normalizes_and_adjusts_low_score_draws():
    poisson_matrix = dixon_coles_score_matrix(1.1, 1.1, rho=0.0)
    adjusted_matrix = dixon_coles_score_matrix(1.1, 1.1, rho=-0.12)

    assert abs(sum(poisson_matrix.values()) - 1) < 1e-6
    assert abs(sum(adjusted_matrix.values()) - 1) < 1e-6
    assert adjusted_matrix[(0, 0)] > poisson_matrix[(0, 0)]
    assert adjusted_matrix[(1, 1)] > poisson_matrix[(1, 1)]
    assert all(probability >= 0 for probability in adjusted_matrix.values())


def test_simulate_world_cup_bracket_returns_advancement_and_title_probabilities():
    teams = [
        MatchStrength(team="Argentina", expected_goals_for=1.8, expected_goals_against=0.9, elo=2050),
        MatchStrength(team="France", expected_goals_for=1.7, expected_goals_against=1.0, elo=2010),
        MatchStrength(team="Brazil", expected_goals_for=1.6, expected_goals_against=1.0, elo=2000),
        MatchStrength(team="England", expected_goals_for=1.4, expected_goals_against=1.1, elo=1940),
    ]

    result = simulate_world_cup_bracket(teams, simulations=200, seed=7)

    assert set(result.champion_probabilities) == {"Argentina", "France", "Brazil", "England"}
    assert abs(sum(result.champion_probabilities.values()) - 1) < 1e-6
    assert result.champion_probabilities["Argentina"] > result.champion_probabilities["England"]
    assert result.round_probabilities["final"]["Argentina"] > 0
    assert result.round_probabilities["final"]["England"] > 0


def test_outcome_probabilities_from_score_matrix_returns_normalized_1x2_values():
    score_matrix = dixon_coles_score_matrix(1.6, 0.9, rho=-0.08)

    probabilities = outcome_probabilities_from_score_matrix(score_matrix)

    assert probabilities.home_win > probabilities.away_win
    assert 0 < probabilities.draw < 1
    assert abs(probabilities.home_win + probabilities.draw + probabilities.away_win - 1) < 1e-6
