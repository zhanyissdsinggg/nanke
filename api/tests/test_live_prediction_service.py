from app.schemas.live_prediction import LivePredictionRequest
from app.prediction.live_service import LivePredictionService


def test_live_prediction_service_boosts_draw_probability_for_late_level_match():
    service = LivePredictionService()
    payload = LivePredictionRequest(
        match_id="fixture-123",
        minute=67,
        score={"home": 1, "away": 1},
        pre_match_probabilities={"home_win": 0.39, "draw": 0.28, "away_win": 0.33},
        red_cards={"home": 0, "away": 0},
        shots_on_target={"home": 5, "away": 3},
    )

    result = service.predict_live(payload)

    assert result.probabilities.draw > payload.pre_match_probabilities.draw
    assert abs(
        result.probabilities.home_win
        + result.probabilities.draw
        + result.probabilities.away_win
        - 1
    ) < 1e-6


def test_live_prediction_service_favors_leading_home_team_late_in_match():
    service = LivePredictionService()
    payload = LivePredictionRequest(
        match_id="fixture-456",
        minute=70,
        score={"home": 2, "away": 1},
        pre_match_probabilities={"home_win": 0.41, "draw": 0.27, "away_win": 0.32},
        red_cards={"home": 0, "away": 0},
        shots_on_target={"home": 6, "away": 4},
    )

    result = service.predict_live(payload)

    assert result.probabilities.home_win > result.probabilities.away_win
    assert result.probability_shift.home_win > 0


def test_live_prediction_penalizes_home_team_red_card():
    service = LivePredictionService()
    baseline = LivePredictionRequest(
        match_id="fixture-red-home-baseline",
        minute=38,
        score={"home": 0, "away": 0},
        pre_match_probabilities={"home_win": 0.44, "draw": 0.29, "away_win": 0.27},
        red_cards={"home": 0, "away": 0},
        shots_on_target={"home": 4, "away": 4},
    )
    with_home_red = LivePredictionRequest(
        match_id="fixture-red-home",
        minute=38,
        score={"home": 0, "away": 0},
        pre_match_probabilities={"home_win": 0.44, "draw": 0.29, "away_win": 0.27},
        red_cards={"home": 1, "away": 0},
        shots_on_target={"home": 4, "away": 4},
    )

    baseline_result = service.predict_live(baseline)
    red_result = service.predict_live(with_home_red)

    assert red_result.probabilities.home_win < baseline_result.probabilities.home_win
    assert red_result.probabilities.away_win > baseline_result.probabilities.away_win


def test_live_prediction_boosts_draw_in_late_level_match():
    service = LivePredictionService()
    pre_match_draw = 0.26
    payload = LivePredictionRequest(
        match_id="fixture-late-draw",
        minute=67,
        score={"home": 1, "away": 1},
        pre_match_probabilities={"home_win": 0.39, "draw": pre_match_draw, "away_win": 0.35},
        red_cards={"home": 0, "away": 0},
        shots_on_target={"home": 5, "away": 5},
    )

    result = service.predict_live(payload)

    assert result.probabilities.draw > pre_match_draw


def test_live_prediction_handles_extreme_inputs_safely():
    service = LivePredictionService()
    payload = LivePredictionRequest(
        match_id="fixture-extreme",
        minute=120,
        score={"home": 9, "away": 8},
        pre_match_probabilities={"home_win": 0.9, "draw": 0.05, "away_win": 0.05},
        red_cards={"home": 3, "away": 4},
        shots_on_target={"home": 25, "away": 24},
    )

    result = service.predict_live(payload)

    assert abs(
        result.probabilities.home_win
        + result.probabilities.draw
        + result.probabilities.away_win
        - 1
    ) < 1e-6
    assert all(
        0 <= probability <= 1
        for probability in (
            result.probabilities.home_win,
            result.probabilities.draw,
            result.probabilities.away_win,
        )
    )
