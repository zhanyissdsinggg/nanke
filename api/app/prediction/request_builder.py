from __future__ import annotations

from typing import Protocol

from app.schemas.prediction import PredictionRecentFeatures, PredictionRequest


class RecentFeaturesBuilder(Protocol):
    def build_for_team(self, team_id: str, window: int = 10):
        pass


def build_prediction_request_with_recent_features(
    baseline: PredictionRequest,
    *,
    home_team_external_id: str,
    away_team_external_id: str,
    recent_features_service: RecentFeaturesBuilder,
    window: int = 10,
) -> PredictionRequest:
    payload = baseline.model_dump()
    payload["home_recent_features"] = _recent_features(
        recent_features_service.build_for_team(home_team_external_id, window=window)
    )
    payload["away_recent_features"] = _recent_features(
        recent_features_service.build_for_team(away_team_external_id, window=window)
    )
    return PredictionRequest(**payload)


def _recent_features(value) -> PredictionRecentFeatures:
    if isinstance(value, PredictionRecentFeatures):
        return value
    if hasattr(value, "__dict__"):
        return PredictionRecentFeatures(**value.__dict__)
    return PredictionRecentFeatures(**value)
