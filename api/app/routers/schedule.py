from __future__ import annotations

from datetime import date as date_type
from pathlib import Path

from fastapi import APIRouter, Depends, Query

from app.connectors.openfootball_client import OpenFootballClient
from app.schemas.schedule import ScheduleMatch
from app.services.schedule_service import ScheduleService

router = APIRouter(prefix="/api/schedule", tags=["schedule"])


def get_schedule_service() -> ScheduleService:
    schedule_path = Path(__file__).parents[4] / "data" / "openfootball" / "worldcup-2026.json"
    return ScheduleService(OpenFootballClient(schedule_path))


@router.get("/worldcup/today")
def get_today_schedule(
    date: str = Query(default_factory=lambda: date_type.today().isoformat()),
    service: ScheduleService = Depends(get_schedule_service),
) -> dict[str, list[ScheduleMatch]]:
    return {"matches": service.get_matches_for_date(date)}
