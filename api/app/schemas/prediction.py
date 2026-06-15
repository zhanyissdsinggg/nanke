from __future__ import annotations

from pydantic import BaseModel, Field


class PredictionRecentFeatures(BaseModel):
    matches_used: int = 0
    avg_goals_for: float = 0.0
    avg_goals_against: float = 0.0
    avg_goal_difference: float = 0.0
    avg_shot_difference: float = 0.0
    avg_shots_inside_box: float = 0.0
    avg_possession_pct: float = 0.0
    avg_pass_accuracy_pct: float = 0.0
    avg_corners: float = 0.0
    avg_fouls: float = 0.0


class PredictionRequest(BaseModel):
    home_team: str
    away_team: str
    home_elo: float
    away_elo: float
    home_attack_strength: float
    away_attack_strength: float
    home_defense_strength: float
    away_defense_strength: float
    neutral_site: bool = False
    rest_days_home: int = 0
    rest_days_away: int = 0
    home_recent_features: PredictionRecentFeatures | None = None
    away_recent_features: PredictionRecentFeatures | None = None


class PredictionProbability(BaseModel):
    home_win: float
    draw: float
    away_win: float


class PredictionExpectedGoals(BaseModel):
    home: float
    away: float


class PredictionScore(BaseModel):
    score: str
    probability: float


class PredictionConfidence(BaseModel):
    level: str
    score: float


class PreMatchPredictionResponse(BaseModel):
    probabilities: PredictionProbability
    expected_goals: PredictionExpectedGoals
    most_likely_scores: list[PredictionScore]
    confidence: PredictionConfidence
    factors: list[str]
    warnings: list[str]


class TournamentSimulationTeam(BaseModel):
    team: str
    expected_goals_for: float = Field(gt=0)
    expected_goals_against: float = Field(gt=0)
    elo: float = Field(gt=0)


class TournamentSimulationRequest(BaseModel):
    teams: list[TournamentSimulationTeam] = Field(min_length=4, max_length=16)
    simulations: int = Field(default=1000, ge=100, le=10000)
    seed: int | None = None


class TournamentSimulationResponse(BaseModel):
    champion_probabilities: dict[str, float]
    round_probabilities: dict[str, dict[str, float]]


class TournamentDataReadiness(BaseModel):
    real_team_count: int
    placeholder_team_count: int
    required_team_count: int = 48
    missing_team_count: int
    is_ready_for_full_worldcup: bool


class TournamentSeedTeamsResponse(BaseModel):
    source: str
    teams: list[TournamentSimulationTeam]
    warnings: list[str]
    readiness: TournamentDataReadiness
