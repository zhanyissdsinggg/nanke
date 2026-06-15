from app.prediction.request_builder import build_prediction_request_with_recent_features
from app.schemas.prediction import PredictionRequest


class FakeRecentFeaturesService:
    def build_for_team(self, team_id: str, window: int = 10):
        assert window == 10
        if team_id == "26":
            return {
                "matches_used": 10,
                "avg_goals_for": 2.0,
                "avg_goals_against": 0.8,
                "avg_goal_difference": 1.2,
                "avg_shot_difference": 3.0,
                "avg_shots_inside_box": 7.0,
                "avg_possession_pct": 55.0,
                "avg_pass_accuracy_pct": 84.0,
                "avg_corners": 6.0,
                "avg_fouls": 11.0,
            }
        return {
            "matches_used": 10,
            "avg_goals_for": 1.2,
            "avg_goals_against": 1.4,
            "avg_goal_difference": -0.2,
            "avg_shot_difference": 0.5,
            "avg_shots_inside_box": 5.0,
            "avg_possession_pct": 48.0,
            "avg_pass_accuracy_pct": 80.0,
            "avg_corners": 4.0,
            "avg_fouls": 13.0,
        }


def test_build_prediction_request_with_recent_features_preserves_baseline_fields():
    baseline = PredictionRequest(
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

    request = build_prediction_request_with_recent_features(
        baseline,
        home_team_external_id="26",
        away_team_external_id="2",
        recent_features_service=FakeRecentFeaturesService(),
    )

    assert request.home_team == "Argentina"
    assert request.away_team == "France"
    assert request.home_recent_features is not None
    assert request.away_recent_features is not None
    assert request.home_recent_features.matches_used == 10
    assert request.away_recent_features.avg_goals_against == 1.4
