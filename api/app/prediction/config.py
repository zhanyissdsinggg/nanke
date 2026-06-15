from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class RecentFeatureWeights:
    goal_difference: float = 0.08
    shot_difference: float = 0.015
    shots_inside_box: float = 0.01
    possession_pct: float = 0.003
    pass_accuracy_pct: float = 0.004
    corners: float = 0.01
    fouls: float = -0.004


@dataclass(frozen=True)
class PredictionModelConfig:
    model_version: str = "elo-poisson-recent-v1"
    recent_window: int = 10
    recent_form_weight: float = 0.35
    long_term_strength_weight: float = 0.65
    max_recent_xg_adjustment: float = 0.35
    recent_feature_weights: RecentFeatureWeights = field(default_factory=RecentFeatureWeights)


DEFAULT_MODEL_CONFIG = PredictionModelConfig()
