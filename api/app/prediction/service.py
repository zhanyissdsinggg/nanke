from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from math import pow

from .config import DEFAULT_MODEL_CONFIG, PredictionModelConfig
from .tournament_simulation import dixon_coles_score_matrix, outcome_probabilities_from_score_matrix
from ..schemas.prediction import (
    PredictionConfidence,
    PredictionExpectedGoals,
    PredictionProbability,
    PredictionRequest,
    PredictionRecentFeatures,
    PredictionScore,
    PreMatchPredictionResponse,
)


@dataclass(frozen=True)
class PredictionService:
    config: PredictionModelConfig = DEFAULT_MODEL_CONFIG

    def predict_pre_match(self, payload: PredictionRequest) -> PreMatchPredictionResponse:
        home_base = 1 / (1 + pow(10, (payload.away_elo - payload.home_elo) / 400))
        away_base = 1 - home_base
        elo_diff = abs(payload.home_elo - payload.away_elo)

        home_xg = self._expected_goals(
            attack=payload.home_attack_strength,
            defense=payload.away_defense_strength,
            rest_days=payload.rest_days_home,
            neutral_site=payload.neutral_site,
            is_home=True,
        )
        away_xg = self._expected_goals(
            attack=payload.away_attack_strength,
            defense=payload.home_defense_strength,
            rest_days=payload.rest_days_away,
            neutral_site=payload.neutral_site,
            is_home=False,
        )
        feature_factors = []
        if payload.home_recent_features and payload.away_recent_features:
            home_adjustment, away_adjustment, feature_factors = self._recent_feature_adjustments(
                payload.home_recent_features,
                payload.away_recent_features,
            )
            home_xg = max(0.2, home_xg + home_adjustment)
            away_xg = max(0.2, away_xg + away_adjustment)

        scores = self._score_matrix(home_xg, away_xg)
        score_outcomes = outcome_probabilities_from_score_matrix(dict(scores))
        home_win = score_outcomes.home_win
        draw = score_outcomes.draw
        away_win = score_outcomes.away_win

        home_win = (home_win + home_base) / 2
        away_win = (away_win + away_base) / 2
        total = home_win + draw + away_win
        if total <= 0 or not all(map(lambda value: value == value and value not in (float("inf"), float("-inf")), [home_win, draw, away_win])):
            home_win, draw, away_win = 1 / 3, 1 / 3, 1 / 3
            total = 1.0
        home_win /= total
        draw /= total
        away_win /= total

        top_scores = sorted(scores, key=lambda item: item[1], reverse=True)[:5]
        factors = [
            f"模型版本: {self.config.model_version}",
            f"长期实力/近期状态权重: {self.config.long_term_strength_weight:.2f}/{self.config.recent_form_weight:.2f}",
            f"Elo差值: {elo_diff:.0f}",
            f"主队Elo基础胜率: {home_base:.2f}",
            "比分模型: Dixon-Coles adjusted Poisson",
            f"预期进球: {home_xg:.2f}-{away_xg:.2f}",
            *feature_factors,
        ]
        warnings = ["当前未纳入伤病/首发数据"]
        confidence = self._confidence(elo_diff, warnings)

        return PreMatchPredictionResponse(
            probabilities=PredictionProbability(home_win=home_win, draw=draw, away_win=away_win),
            expected_goals=PredictionExpectedGoals(home=home_xg, away=away_xg),
            most_likely_scores=[PredictionScore(score=f"{h}-{a}", probability=p) for (h, a), p in top_scores],
            confidence=confidence,
            factors=factors,
            warnings=warnings,
        )

    def _expected_goals(self, attack: float, defense: float, rest_days: int, neutral_site: bool, is_home: bool) -> float:
        base = 1.35 * attack * (1.0 / max(defense, 0.5))
        rest_bonus = min(max(rest_days, 0), 7) * 0.03
        home_bonus = 0.0 if neutral_site else (0.08 if is_home else -0.04)
        return max(0.2, base + rest_bonus + home_bonus)

    def _score_matrix(self, home_xg: float, away_xg: float) -> list[tuple[tuple[int, int], float]]:
        return list(dixon_coles_score_matrix(home_xg, away_xg, max_goals=5).items())

    def _recent_feature_adjustments(
        self,
        home: PredictionRecentFeatures,
        away: PredictionRecentFeatures,
    ) -> tuple[float, float, list[str]]:
        home_matches = max(home.matches_used, 0)
        away_matches = max(away.matches_used, 0)
        confidence_weight = min(home_matches, away_matches, self.config.recent_window) / self.config.recent_window
        if confidence_weight <= 0:
            return 0.0, 0.0, []

        goal_edge = home.avg_goal_difference - away.avg_goal_difference
        shot_edge = home.avg_shot_difference - away.avg_shot_difference
        box_shot_edge = home.avg_shots_inside_box - away.avg_shots_inside_box
        possession_edge = home.avg_possession_pct - away.avg_possession_pct
        pass_edge = home.avg_pass_accuracy_pct - away.avg_pass_accuracy_pct
        corner_edge = home.avg_corners - away.avg_corners
        foul_edge = home.avg_fouls - away.avg_fouls

        weights = self.config.recent_feature_weights
        adjustment = (
            goal_edge * weights.goal_difference
            + shot_edge * weights.shot_difference
            + box_shot_edge * weights.shots_inside_box
            + possession_edge * weights.possession_pct
            + pass_edge * weights.pass_accuracy_pct
            + corner_edge * weights.corners
            + foul_edge * weights.fouls
        ) * confidence_weight * (self.config.recent_form_weight / 0.35)
        adjustment = max(
            -self.config.max_recent_xg_adjustment,
            min(self.config.max_recent_xg_adjustment, adjustment),
        )

        factors = [
            f"近{self.config.recent_window}场净胜球差值: {goal_edge:.2f}",
            f"近{self.config.recent_window}场射门差值: {shot_edge:.2f}",
            f"近{self.config.recent_window}场禁区内射门差值: {box_shot_edge:.2f}",
            f"近{self.config.recent_window}场控球/传球差值: {possession_edge:.1f}%/{pass_edge:.1f}%",
            f"近{self.config.recent_window}场角球/犯规差值: {corner_edge:.2f}/{foul_edge:.2f}",
        ]
        return adjustment, -adjustment, factors

    def _confidence(self, elo_diff: float, warnings: Iterable[str]) -> PredictionConfidence:
        if elo_diff >= 150:
            return PredictionConfidence(level="high", score=0.78)
        if elo_diff < 50:
            return PredictionConfidence(level="medium", score=0.64)
        if any("未纳入伤病" in warning for warning in warnings):
            return PredictionConfidence(level="low", score=0.52)
        return PredictionConfidence(level="medium", score=0.58)


def get_prediction_service() -> PredictionService:
    return PredictionService()
