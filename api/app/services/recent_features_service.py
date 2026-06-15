from __future__ import annotations

import json
from typing import Protocol

from app.prediction.features import MatchTeamStatistics, TeamRecentFeatureSet, build_team_recent_features
from app.schemas.fixture_statistics import FixtureTeamStatistics
from app.schemas.team_fixture import TeamFixture


class RecentFeaturesClient(Protocol):
    def get_recent_team_fixtures(self, team_id: str, last: int = 10) -> list[TeamFixture]:
        pass

    def get_fixture_statistics(self, fixture_id: str) -> list[FixtureTeamStatistics]:
        pass


class RecentFeaturesCache(Protocol):
    def get(self, key: str):
        pass

    def setex(self, key: str, ttl: int, value: str) -> object:
        pass


class RecentFeaturesService:
    def __init__(
        self,
        api_client: RecentFeaturesClient,
        redis_client: RecentFeaturesCache | None = None,
        cache_ttl_seconds: int = 300,
    ) -> None:
        self.api_client = api_client
        self.redis_client = redis_client
        self.cache_ttl_seconds = cache_ttl_seconds

    def build_for_team(self, team_id: str, window: int = 10) -> TeamRecentFeatureSet:
        cache_key = f"recent-features:team:{team_id}:window:{window}"
        cached_features = self._get_cached_features(cache_key)
        if cached_features is not None:
            return cached_features

        fixtures = self.api_client.get_recent_team_fixtures(team_id, last=window)
        matches: list[MatchTeamStatistics] = []

        for fixture in fixtures:
            match_statistics = self._match_statistics_for_team(team_id, fixture)
            if match_statistics is not None:
                matches.append(match_statistics)

        features = build_team_recent_features(matches, window=window)
        self._cache_features(cache_key, features)
        return features

    def _get_cached_features(self, cache_key: str) -> TeamRecentFeatureSet | None:
        if self.redis_client is None:
            return None
        try:
            cached = self.redis_client.get(cache_key)
        except Exception:
            return None
        if not cached:
            return None
        if isinstance(cached, bytes):
            cached = cached.decode("utf-8")
        try:
            return TeamRecentFeatureSet(**json.loads(cached))
        except (TypeError, ValueError):
            return None

    def _cache_features(self, cache_key: str, features: TeamRecentFeatureSet) -> None:
        if self.redis_client is None:
            return
        try:
            self.redis_client.setex(cache_key, self.cache_ttl_seconds, json.dumps(features.__dict__))
        except Exception:
            return

    def _match_statistics_for_team(self, team_id: str, fixture: TeamFixture) -> MatchTeamStatistics | None:
        if fixture.home_goals is None or fixture.away_goals is None:
            return None

        fixture_statistics = self.api_client.get_fixture_statistics(fixture.fixture_id)
        team_statistics = self._find_team_statistics(team_id, fixture_statistics)
        opponent_statistics = self._find_opponent_statistics(team_id, fixture_statistics)
        if team_statistics is None or opponent_statistics is None:
            return None

        is_home = fixture.home_team_external_id == team_id
        goals_for = fixture.home_goals if is_home else fixture.away_goals
        goals_against = fixture.away_goals if is_home else fixture.home_goals

        return MatchTeamStatistics(
            goals_for=goals_for,
            goals_against=goals_against,
            shots_for=team_statistics.total_shots,
            shots_against=opponent_statistics.total_shots,
            shots_inside_box_for=team_statistics.shots_inside_box,
            possession_pct=team_statistics.possession_pct,
            pass_accuracy_pct=team_statistics.pass_accuracy_pct,
            corners_for=team_statistics.corners,
            fouls_for=team_statistics.fouls,
        )

    def _find_team_statistics(
        self,
        team_id: str,
        statistics: list[FixtureTeamStatistics],
    ) -> FixtureTeamStatistics | None:
        return next((item for item in statistics if item.team_external_id == team_id), None)

    def _find_opponent_statistics(
        self,
        team_id: str,
        statistics: list[FixtureTeamStatistics],
    ) -> FixtureTeamStatistics | None:
        return next((item for item in statistics if item.team_external_id != team_id), None)
