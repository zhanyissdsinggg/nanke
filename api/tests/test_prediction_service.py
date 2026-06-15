from app.schemas.prediction import PredictionRequest
from app.prediction.config import PredictionModelConfig, RecentFeatureWeights
from app.prediction.service import PredictionService


def test_pre_match_prediction_service_returns_balanced_probabilities():
    service = PredictionService()
    payload = PredictionRequest(
        home_team="Argentina",
        away_team="France",
        home_elo=2040,
        away_elo=1995,
        home_attack_strength=1.18,
        away_attack_strength=1.11,
        home_defense_strength=0.86,
        away_defense_strength=0.91,
        neutral_site=True,
        rest_days_home=5,
        rest_days_away=4,
    )

    result = service.predict_pre_match(payload)

    assert abs(result.probabilities.home_win + result.probabilities.draw + result.probabilities.away_win - 1) < 1e-6
    assert 0 <= result.probabilities.home_win <= 1
    assert 0 <= result.probabilities.draw <= 1
    assert 0 <= result.probabilities.away_win <= 1
    assert result.expected_goals.home > 0
    assert result.expected_goals.away > 0
    assert result.most_likely_scores
    assert isinstance(result.most_likely_scores[0].score, str)
    assert "-" in result.most_likely_scores[0].score
    assert result.confidence.level in {"low", "medium", "high"}
    assert any("伤病" in warning or "首发" in warning for warning in result.warnings)


def test_pre_match_prediction_service_returns_high_confidence_for_large_elo_gap():
    service = PredictionService()
    payload = PredictionRequest(
        home_team="Argentina",
        away_team="San Marino",
        home_elo=2150,
        away_elo=1900,
        home_attack_strength=1.25,
        away_attack_strength=0.72,
        home_defense_strength=0.82,
        away_defense_strength=1.15,
        neutral_site=True,
        rest_days_home=6,
        rest_days_away=3,
    )

    result = service.predict_pre_match(payload)

    assert result.confidence.level == "high"
    assert abs(result.probabilities.home_win + result.probabilities.draw + result.probabilities.away_win - 1) < 1e-6


def test_pre_match_prediction_service_uses_optional_recent_features():
    service = PredictionService()
    baseline = PredictionRequest(
        home_team="Argentina",
        away_team="France",
        home_elo=2040,
        away_elo=1995,
        home_attack_strength=1.0,
        away_attack_strength=1.0,
        home_defense_strength=1.0,
        away_defense_strength=1.0,
        neutral_site=True,
        rest_days_home=4,
        rest_days_away=4,
    )
    enriched_payload = baseline.model_dump()
    enriched_payload.pop("home_recent_features")
    enriched_payload.pop("away_recent_features")
    enriched = PredictionRequest(
        **enriched_payload,
        home_recent_features={
            "matches_used": 10,
            "avg_goals_for": 2.1,
            "avg_goals_against": 0.8,
            "avg_goal_difference": 1.3,
            "avg_shot_difference": 4.0,
            "avg_shots_inside_box": 8.0,
            "avg_possession_pct": 58.0,
            "avg_pass_accuracy_pct": 86.0,
            "avg_corners": 6.0,
            "avg_fouls": 10.0,
        },
        away_recent_features={
            "matches_used": 10,
            "avg_goals_for": 1.0,
            "avg_goals_against": 1.5,
            "avg_goal_difference": -0.5,
            "avg_shot_difference": -1.0,
            "avg_shots_inside_box": 4.0,
            "avg_possession_pct": 46.0,
            "avg_pass_accuracy_pct": 79.0,
            "avg_corners": 3.0,
            "avg_fouls": 14.0,
        },
    )

    baseline_result = service.predict_pre_match(baseline)
    enriched_result = service.predict_pre_match(enriched)

    assert enriched_result.expected_goals.home > baseline_result.expected_goals.home
    assert enriched_result.expected_goals.away < baseline_result.expected_goals.away
    assert any("近10场" in factor for factor in enriched_result.factors)
    assert any("射门差值" in factor for factor in enriched_result.factors)
    assert any("禁区内射门差值" in factor for factor in enriched_result.factors)
    assert any("角球/犯规差值" in factor for factor in enriched_result.factors)
    assert any("长期实力/近期状态权重" in factor for factor in enriched_result.factors)


def test_pre_match_prediction_service_uses_dixon_coles_score_model_factor():
    service = PredictionService()
    payload = PredictionRequest(
        home_team="Argentina",
        away_team="France",
        home_elo=2040,
        away_elo=1995,
        home_attack_strength=1.18,
        away_attack_strength=1.11,
        home_defense_strength=0.86,
        away_defense_strength=0.91,
        neutral_site=True,
        rest_days_home=5,
        rest_days_away=4,
    )

    result = service.predict_pre_match(payload)

    assert any("Dixon-Coles" in factor for factor in result.factors)


def test_pre_match_prediction_service_supports_configured_recent_form_weight():
    payload = PredictionRequest(
        home_team="Argentina",
        away_team="France",
        home_elo=2000,
        away_elo=2000,
        home_attack_strength=1.0,
        away_attack_strength=1.0,
        home_defense_strength=1.0,
        away_defense_strength=1.0,
        neutral_site=True,
        rest_days_home=4,
        rest_days_away=4,
        home_recent_features={
            "matches_used": 10,
            "avg_goal_difference": 2.0,
            "avg_shot_difference": 5.0,
            "avg_shots_inside_box": 9.0,
            "avg_possession_pct": 60.0,
            "avg_pass_accuracy_pct": 88.0,
            "avg_corners": 7.0,
            "avg_fouls": 8.0,
        },
        away_recent_features={
            "matches_used": 10,
            "avg_goal_difference": -1.0,
            "avg_shot_difference": -2.0,
            "avg_shots_inside_box": 4.0,
            "avg_possession_pct": 45.0,
            "avg_pass_accuracy_pct": 78.0,
            "avg_corners": 3.0,
            "avg_fouls": 15.0,
        },
    )
    low_recent_service = PredictionService(
        config=PredictionModelConfig(
            model_version="test-low-recent",
            recent_form_weight=0.2,
            long_term_strength_weight=0.8,
            recent_feature_weights=RecentFeatureWeights(),
        )
    )
    high_recent_service = PredictionService(
        config=PredictionModelConfig(
            model_version="test-high-recent",
            recent_form_weight=0.5,
            long_term_strength_weight=0.5,
            recent_feature_weights=RecentFeatureWeights(),
        )
    )

    low_recent_result = low_recent_service.predict_pre_match(payload)
    high_recent_result = high_recent_service.predict_pre_match(payload)

    assert high_recent_result.expected_goals.home > low_recent_result.expected_goals.home
    assert high_recent_result.expected_goals.away < low_recent_result.expected_goals.away
    assert any("test-high-recent" in factor for factor in high_recent_result.factors)


def test_score_matrix_falls_back_safely_for_extreme_inputs():
    service = PredictionService()

    matrix = service._score_matrix(float("inf"), float("nan"))

    assert len(matrix) == 36
    assert abs(sum(probability for _, probability in matrix) - 1) < 1e-6
    assert all(0 <= probability <= 1 for _, probability in matrix)
