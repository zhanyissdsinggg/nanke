from datetime import datetime, timezone

from app.db.models import Competition, Match, Team, User, UserRole


def test_match_model_stores_core_live_score_fields():
    competition = Competition(name="FIFA World Cup", season=2026, source="openfootball")
    home = Team(name="Argentina", country_code="ARG", source="openfootball")
    away = Team(name="France", country_code="FRA", source="openfootball")
    match = Match(
        competition=competition,
        stage="Group Stage",
        group_name="Group A",
        home_team=home,
        away_team=away,
        venue="MetLife Stadium",
        city="East Rutherford",
        kickoff_at=datetime(2026, 6, 11, 20, 0, tzinfo=timezone.utc),
        status="NS",
        home_score=0,
        away_score=0,
        source="openfootball",
    )

    assert match.competition.name == "FIFA World Cup"
    assert match.home_team.country_code == "ARG"
    assert match.away_team.country_code == "FRA"
    assert match.status == "NS"


def test_user_model_stores_role_and_active_state():
    user = User(
        email="admin@example.com",
        password_hash="hashed",
        role=UserRole.ADMIN,
        is_active=True,
    )

    assert user.email == "admin@example.com"
    assert user.role == UserRole.ADMIN
    assert user.is_active is True
