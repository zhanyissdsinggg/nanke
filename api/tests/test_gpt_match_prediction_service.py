import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.database import Base
from app.db.models import PredictionAudit
from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.live import LiveFixture, LiveScore, LiveTeam
from app.services.gpt_match_prediction_service import GptMatchPredictionService


class FakeApiFootballClient:
    def __init__(self, fixture=None, statistics=None):
        self.fixture = fixture
        self.statistics = statistics or []

    def get_fixture_by_id(self, fixture_id: str):
        assert fixture_id == "12345"
        return self.fixture

    def get_fixture_statistics(self, fixture_id: str):
        assert fixture_id == "12345"
        return self.statistics


class FakeGptClient:
    def generate_prediction(self, context: str) -> str:
        assert "Argentina" in context
        assert "Shots on Goal" in context
        return "Argentina has the stronger real-data profile."


def make_session():
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    return sessionmaker(bind=engine)()


def test_gpt_match_prediction_service_uses_real_fixture_stats_and_gpt_text():
    service = GptMatchPredictionService(
        api_client=FakeApiFootballClient(
            fixture=LiveFixture(
                external_id="12345",
                competition="FIFA World Cup",
                season=2026,
                home_team=LiveTeam(external_id="26", name="Argentina"),
                away_team=LiveTeam(external_id="2", name="France"),
                status="NS",
                minute=None,
                score=LiveScore(home=None, away=None),
            ),
            statistics=[
                FixtureTeamStatistics(team_external_id="26", team_name="Argentina", shots_on_goal=6, total_shots=14),
                FixtureTeamStatistics(team_external_id="2", team_name="France", shots_on_goal=4, total_shots=10),
            ],
        ),
        gpt_client=FakeGptClient(),
        api_football_configured=True,
        gpt_configured=True,
        model="gpt-5",
    )

    session = make_session()

    result = service.predict_fixture("12345", db=session)

    assert result.fixture.external_id == "12345"
    assert result.prediction_text == "Argentina has the stronger real-data profile."
    assert result.model == "gpt-5"
    assert result.sources == ["api-football", "openai-responses"]
    audit = session.query(PredictionAudit).one()
    assert audit.fixture_id == "12345"
    assert audit.status == "succeeded"
    assert audit.model == "gpt-5"
    assert audit.sources_json == ["api-football", "openai-responses"]
    assert audit.fixture_json["external_id"] == "12345"
    assert audit.statistics_json[0]["team_name"] == "Argentina"
    assert audit.output_text == "Argentina has the stronger real-data profile."


def test_gpt_match_prediction_service_rejects_missing_api_football_key():
    service = GptMatchPredictionService(
        api_client=FakeApiFootballClient(),
        gpt_client=FakeGptClient(),
        api_football_configured=False,
        gpt_configured=True,
        model="gpt-5",
    )

    with pytest.raises(HTTPException) as exc:
        service.predict_fixture("12345")

    assert exc.value.status_code == 503
    assert exc.value.detail["error"]["code"] == "api_football_unavailable"


def test_gpt_match_prediction_service_rejects_missing_statistics():
    service = GptMatchPredictionService(
        api_client=FakeApiFootballClient(
            fixture=LiveFixture(
                external_id="12345",
                competition="FIFA World Cup",
                season=2026,
                home_team=LiveTeam(external_id="26", name="Argentina"),
                away_team=LiveTeam(external_id="2", name="France"),
                status="NS",
                minute=None,
                score=LiveScore(home=None, away=None),
            ),
            statistics=[],
        ),
        gpt_client=FakeGptClient(),
        api_football_configured=True,
        gpt_configured=True,
        model="gpt-5",
    )

    session = make_session()

    with pytest.raises(HTTPException) as exc:
        service.predict_fixture("12345", db=session)

    assert exc.value.status_code == 422
    assert exc.value.detail["error"]["code"] == "fixture_statistics_insufficient"
    audit = session.query(PredictionAudit).one()
    assert audit.fixture_id == "12345"
    assert audit.status == "failed"
    assert audit.error_code == "fixture_statistics_insufficient"
    assert audit.output_text is None
