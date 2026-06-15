from pydantic import BaseModel, Field


class LivePredictionScore(BaseModel):
    home: int = Field(ge=0)
    away: int = Field(ge=0)


class LivePredictionProbabilities(BaseModel):
    home_win: float = Field(ge=0.0)
    draw: float = Field(ge=0.0)
    away_win: float = Field(ge=0.0)


class LivePredictionCountPair(BaseModel):
    home: int = Field(ge=0)
    away: int = Field(ge=0)


class LivePredictionConfidence(BaseModel):
    level: str
    score: float = Field(ge=0.0, le=1.0)


class LivePredictionProbabilityShift(BaseModel):
    home_win: float
    draw: float
    away_win: float


class LivePredictionRequest(BaseModel):
    match_id: str
    minute: int = Field(ge=0, le=120)
    score: LivePredictionScore
    pre_match_probabilities: LivePredictionProbabilities
    red_cards: LivePredictionCountPair
    shots_on_target: LivePredictionCountPair


class LivePredictionResponse(BaseModel):
    match_id: str
    minute: int
    probabilities: LivePredictionProbabilities
    confidence: LivePredictionConfidence
    probability_shift: LivePredictionProbabilityShift
    explanations: list[str]
