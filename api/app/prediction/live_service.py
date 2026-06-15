from dataclasses import dataclass

from app.schemas.live_prediction import (
    LivePredictionConfidence,
    LivePredictionProbabilities,
    LivePredictionProbabilityShift,
    LivePredictionRequest,
    LivePredictionResponse,
)


@dataclass(frozen=True)
class LivePredictionService:
    def predict_live(self, payload: LivePredictionRequest) -> LivePredictionResponse:
        pre_match = payload.pre_match_probabilities
        home_goals = payload.score.home
        away_goals = payload.score.away
        goal_diff = home_goals - away_goals
        minute_weight = min(max(payload.minute, 0), 90) / 90

        home_win = pre_match.home_win
        draw = pre_match.draw
        away_win = pre_match.away_win
        explanations: list[str] = []

        if goal_diff == 0 and payload.minute >= 60:
            draw_boost = 0.12 * minute_weight
            draw += draw_boost
            home_win -= draw_boost / 2
            away_win -= draw_boost / 2
            explanations.append(f"比赛进行到{payload.minute}分钟仍然战平，平局概率上调。")
        elif goal_diff > 0:
            lead_boost = min(0.5, 0.22 * minute_weight * goal_diff)
            home_win += lead_boost
            draw -= lead_boost * 0.35
            away_win -= lead_boost * 0.65
            explanations.append(f"主队在第{payload.minute}分钟领先，主胜概率提升。")
        else:
            lead_boost = min(0.5, 0.22 * minute_weight * abs(goal_diff))
            away_win += lead_boost
            draw -= lead_boost * 0.35
            home_win -= lead_boost * 0.65
            explanations.append(f"客队在第{payload.minute}分钟领先，客胜概率提升。")

        red_card_swing = 0.08 * (payload.red_cards.away - payload.red_cards.home)
        if red_card_swing:
            home_win += red_card_swing
            away_win -= red_card_swing
            explanations.append("红牌情况改变了双方胜率倾向。")

        shot_swing = 0.015 * (payload.shots_on_target.home - payload.shots_on_target.away)
        if shot_swing:
            home_win += shot_swing
            away_win -= shot_swing
            explanations.append("射正差异带来小幅动态修正。")

        home_win = max(home_win, 0.0)
        draw = max(draw, 0.0)
        away_win = max(away_win, 0.0)
        total = home_win + draw + away_win
        if total <= 0:
            home_win = draw = away_win = 1 / 3
            total = 1.0

        probabilities = LivePredictionProbabilities(
            home_win=home_win / total,
            draw=draw / total,
            away_win=away_win / total,
        )
        probability_shift = LivePredictionProbabilityShift(
            home_win=probabilities.home_win - pre_match.home_win,
            draw=probabilities.draw - pre_match.draw,
            away_win=probabilities.away_win - pre_match.away_win,
        )

        confidence_score = min(0.92, 0.45 + minute_weight * 0.3 + abs(goal_diff) * 0.08)
        if confidence_score >= 0.75:
            confidence_level = "high"
        elif confidence_score >= 0.58:
            confidence_level = "medium"
        else:
            confidence_level = "low"

        return LivePredictionResponse(
            match_id=payload.match_id,
            minute=payload.minute,
            probabilities=probabilities,
            confidence=LivePredictionConfidence(level=confidence_level, score=confidence_score),
            probability_shift=probability_shift,
            explanations=explanations or ["当前比赛数据与赛前预期接近，概率仅小幅波动。"],
        )
