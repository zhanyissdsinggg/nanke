import httpx

from app.schemas.api_football import ApiFootballLeague
from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.live import LiveFixture, LiveScore, LiveTeam
from app.schemas.team_fixture import TeamFixture


class ApiFootballError(RuntimeError):
    pass


class ApiFootballClient:
    def __init__(self, base_url: str, api_key: str) -> None:
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key

    def get_status(self) -> dict:
        if not self.api_key:
            return {"configured": False}

        response = httpx.get(
            f"{self.base_url}/status",
            headers={"x-apisports-key": self.api_key},
            timeout=20,
        )
        response.raise_for_status()
        payload = response.json()
        self._raise_for_api_errors(payload)
        status = payload.get("response", {})
        status["configured"] = True
        return status

    def get_live_fixtures(self) -> list[LiveFixture]:
        if not self.api_key:
            return []

        response = httpx.get(
            f"{self.base_url}/fixtures",
            params={"live": "all"},
            headers={"x-apisports-key": self.api_key},
            timeout=20,
        )
        response.raise_for_status()
        payload = response.json()
        self._raise_for_api_errors(payload)

        fixtures: list[LiveFixture] = []
        for item in payload.get("response", []):
            fixtures.append(self._normalize_live_fixture(item))

        return fixtures

    def get_fixture_by_id(self, fixture_id: str) -> LiveFixture | None:
        if not self.api_key:
            return None

        response = httpx.get(
            f"{self.base_url}/fixtures",
            params={"id": fixture_id},
            headers={"x-apisports-key": self.api_key},
            timeout=20,
        )
        response.raise_for_status()
        payload = response.json()
        self._raise_for_api_errors(payload)
        fixtures = payload.get("response", [])
        if not fixtures:
            return None
        return self._normalize_live_fixture(fixtures[0])

    def get_fixtures(self, league_id: str, season: int, date: str | None = None) -> list[LiveFixture]:
        if not self.api_key:
            return []

        params: dict[str, str | int] = {"league": league_id, "season": season}
        if date:
            params["date"] = date

        response = httpx.get(
            f"{self.base_url}/fixtures",
            params=params,
            headers={"x-apisports-key": self.api_key},
            timeout=20,
        )
        response.raise_for_status()
        payload = response.json()
        self._raise_for_api_errors(payload)
        return [self._normalize_live_fixture(item) for item in payload.get("response", [])]

    def search_leagues(self, search: str, season: int | None = None) -> list[ApiFootballLeague]:
        if not self.api_key:
            return []

        params: dict[str, str | int] = {"search": search}
        if season is not None:
            params["season"] = season

        response = httpx.get(
            f"{self.base_url}/leagues",
            params=params,
            headers={"x-apisports-key": self.api_key},
            timeout=20,
        )
        response.raise_for_status()
        payload = response.json()
        self._raise_for_api_errors(payload)
        return [self._normalize_league(item) for item in payload.get("response", [])]

    def get_fixture_statistics(self, fixture_id: str) -> list[FixtureTeamStatistics]:
        if not self.api_key:
            return []

        response = httpx.get(
            f"{self.base_url}/fixtures/statistics",
            params={"fixture": fixture_id},
            headers={"x-apisports-key": self.api_key},
            timeout=20,
        )
        response.raise_for_status()
        payload = response.json()
        self._raise_for_api_errors(payload)

        return [self._normalize_fixture_team_statistics(item) for item in payload.get("response", [])]

    def get_recent_team_fixtures(self, team_id: str, last: int = 10) -> list[TeamFixture]:
        if not self.api_key:
            return []

        response = httpx.get(
            f"{self.base_url}/fixtures",
            params={"team": team_id, "last": last},
            headers={"x-apisports-key": self.api_key},
            timeout=20,
        )
        response.raise_for_status()
        payload = response.json()
        self._raise_for_api_errors(payload)

        return [self._normalize_team_fixture(item) for item in payload.get("response", [])]

    def _normalize_team_fixture(self, item: dict) -> TeamFixture:
        fixture = item.get("fixture", {})
        fixture_id = fixture.get("id")
        if fixture_id is None:
            raise ValueError("API-Football fixture id is required")
        teams = item.get("teams", {})
        home_team = teams.get("home", {})
        away_team = teams.get("away", {})
        goals = item.get("goals", {})

        return TeamFixture(
            fixture_id=str(fixture_id),
            date=fixture.get("date"),
            home_team_external_id=_string_id(home_team.get("id")),
            home_team_name=home_team.get("name", ""),
            away_team_external_id=_string_id(away_team.get("id")),
            away_team_name=away_team.get("name", ""),
            home_goals=goals.get("home"),
            away_goals=goals.get("away"),
        )

    def _normalize_live_fixture(self, item: dict) -> LiveFixture:
        fixture = item.get("fixture", {})
        fixture_id = fixture.get("id")
        if fixture_id is None:
            raise ValueError("API-Football fixture id is required")
        status = fixture.get("status", {})
        league = item.get("league", {})
        teams = item.get("teams", {})
        home_team = teams.get("home", {})
        away_team = teams.get("away", {})
        goals = item.get("goals", {})

        return LiveFixture(
            external_id=str(fixture_id),
            competition=league.get("name", ""),
            season=league.get("season"),
            home_team=LiveTeam(
                external_id=str(home_team["id"]) if home_team.get("id") is not None else None,
                name=home_team.get("name", ""),
            ),
            away_team=LiveTeam(
                external_id=str(away_team["id"]) if away_team.get("id") is not None else None,
                name=away_team.get("name", ""),
            ),
            status=status.get("short") or "unknown",
            minute=status.get("elapsed"),
            score=LiveScore(
                home=goals.get("home"),
                away=goals.get("away"),
            ),
        )

    def _normalize_fixture_team_statistics(self, item: dict) -> FixtureTeamStatistics:
        team = item.get("team", {})
        raw_stats = {
            statistic.get("type", ""): statistic.get("value")
            for statistic in item.get("statistics", [])
            if isinstance(statistic, dict)
        }
        team_id = team.get("id")

        return FixtureTeamStatistics(
            team_external_id=str(team_id) if team_id is not None else None,
            team_name=team.get("name", ""),
            shots_on_goal=_number(raw_stats.get("Shots on Goal")),
            total_shots=_number(raw_stats.get("Total Shots")),
            shots_inside_box=_number(raw_stats.get("Shots insidebox")),
            possession_pct=_number(raw_stats.get("Ball Possession")),
            passes_accurate=_number(raw_stats.get("Passes accurate")),
            pass_accuracy_pct=_number(raw_stats.get("Passes %")),
            corners=_number(raw_stats.get("Corner Kicks")),
            fouls=_number(raw_stats.get("Fouls")),
        )

    def _normalize_league(self, item: dict) -> ApiFootballLeague:
        league = item.get("league", {})
        country = item.get("country", {})
        league_id = league.get("id")
        if league_id is None:
            raise ValueError("API-Football league id is required")
        return ApiFootballLeague(
            external_id=str(league_id),
            name=league.get("name", ""),
            country=country.get("name", ""),
            league_type=league.get("type", ""),
            seasons=[season["year"] for season in item.get("seasons", []) if season.get("year") is not None],
        )

    def _raise_for_api_errors(self, payload: dict) -> None:
        errors = payload.get("errors")
        if not errors:
            return
        if isinstance(errors, dict):
            message = "; ".join(str(value) for value in errors.values())
        elif isinstance(errors, list):
            message = "; ".join(str(value) for value in errors)
        else:
            message = str(errors)
        raise ApiFootballError(message[:240] or "API-Football returned an error")


def _number(value) -> float:
    if value is None:
        return 0.0
    if isinstance(value, str):
        value = value.strip().replace("%", "")
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def _string_id(value) -> str | None:
    return str(value) if value is not None else None
