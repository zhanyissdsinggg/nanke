from __future__ import annotations

from typing import Protocol

from fastapi import HTTPException, status
from pydantic import TypeAdapter
from sqlalchemy.orm import Session

from app.db.models import PredictionAudit
from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.gpt_prediction import GptMatchPredictionResponse
from app.schemas.live import LiveFixture


class RealMatchDataClient(Protocol):
    def get_fixture_by_id(self, fixture_id: str) -> LiveFixture | None:
        pass

    def get_fixture_statistics(self, fixture_id: str) -> list[FixtureTeamStatistics]:
        pass


class GptPredictionClient(Protocol):
    def generate_prediction(self, context: str) -> str:
        pass


class GptMatchPredictionService:
    def __init__(
        self,
        api_client: RealMatchDataClient,
        gpt_client: GptPredictionClient,
        api_football_configured: bool,
        gpt_configured: bool,
        model: str,
    ) -> None:
        self.api_client = api_client
        self.gpt_client = gpt_client
        self.api_football_configured = api_football_configured
        self.gpt_configured = gpt_configured
        self.model = model

    def predict_fixture(self, fixture_id: str, db: Session | None = None) -> GptMatchPredictionResponse:
        try:
            response = self._predict_fixture(fixture_id)
        except HTTPException as exc:
            _record_audit(
                db,
                channel="fixture_id",
                fixture_id=fixture_id,
                request_json={"fixture_id": fixture_id},
                fixture=None,
                statistics=[],
                sources=[],
                model=self.model,
                output_text=None,
                status="failed",
                error_code=_error_code(exc),
            )
            raise
        _record_audit(
            db,
            channel="fixture_id",
            fixture_id=fixture_id,
            request_json={"fixture_id": fixture_id},
            fixture=response.fixture,
            statistics=response.statistics,
            sources=response.sources,
            model=response.model,
            output_text=response.prediction_text,
            status="succeeded",
            error_code=None,
        )
        return response

    def _predict_fixture(self, fixture_id: str) -> GptMatchPredictionResponse:
        if not self.api_football_configured:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "error": {
                        "code": "api_football_unavailable",
                        "message": "API-Football key is required for real match prediction.",
                    }
                },
            )
        if not self.gpt_configured:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "error": {
                        "code": "gpt_prediction_unavailable",
                        "message": "OPENAI_API_KEY is required for GPT match prediction.",
                    }
                },
            )

        fixture = self.api_client.get_fixture_by_id(fixture_id)
        if fixture is None:
            raise HTTPException(
                status_code=404,
                detail={
                    "error": {
                        "code": "fixture_not_found",
                        "message": "API-Football did not return this fixture.",
                    }
                },
            )

        statistics = self.api_client.get_fixture_statistics(fixture_id)
        if len(statistics) < 2:
            raise HTTPException(
                status_code=422,
                detail={
                    "error": {
                        "code": "fixture_statistics_insufficient",
                        "message": "API-Football fixture statistics are required for both teams.",
                    }
                },
            )

        prediction_text = self.gpt_client.generate_prediction(_build_context(fixture, statistics))
        return GptMatchPredictionResponse(
            fixture=fixture,
            statistics=statistics,
            prediction_text=prediction_text,
            model=self.model,
            sources=["api-football", "openai-responses"],
        )


def _record_audit(
    db: Session | None,
    *,
    channel: str,
    fixture_id: str,
    request_json: dict,
    fixture: LiveFixture | None,
    statistics: list[FixtureTeamStatistics],
    sources: list[str],
    model: str | None,
    output_text: str | None,
    status: str,
    error_code: str | None,
) -> None:
    if db is None:
        return
    db.add(
        PredictionAudit(
            channel=channel,
            fixture_id=fixture_id,
            request_json=request_json,
            fixture_json=_dump_model(fixture) if fixture is not None else None,
            statistics_json=[_dump_model(statistic) for statistic in statistics],
            sources_json=sources,
            model=model,
            output_text=output_text,
            output_version="v1",
            status=status,
            error_code=error_code,
        )
    )
    db.commit()


def _dump_model(value) -> dict:
    return TypeAdapter(type(value)).dump_python(value, mode="json")


def _error_code(exc: HTTPException) -> str:
    detail = exc.detail if isinstance(exc.detail, dict) else {}
    error = detail.get("error", {}) if isinstance(detail, dict) else {}
    return error.get("code", str(exc.status_code))


def _build_context(fixture: LiveFixture, statistics: list[FixtureTeamStatistics]) -> str:
    stat_lines = [
        (
            f"{item.team_name}: Shots on Goal {item.shots_on_goal}, Total Shots {item.total_shots}, "
            f"Shots inside box {item.shots_inside_box}, Possession {item.possession_pct}%, "
            f"Pass accuracy {item.pass_accuracy_pct}%, Corners {item.corners}, Fouls {item.fouls}"
        )
        for item in statistics
    ]
    return "\n".join(
        [
            f"Fixture ID: {fixture.external_id}",
            f"Competition: {fixture.competition}",
            f"Season: {fixture.season}",
            f"Match: {fixture.home_team.name} vs {fixture.away_team.name}",
            f"Status: {fixture.status}, minute: {fixture.minute}",
            f"Score: {fixture.score.home}-{fixture.score.away}",
            "Real API-Football statistics:",
            *stat_lines,
        ]
    )
