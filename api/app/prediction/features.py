from __future__ import annotations

from dataclasses import dataclass
from statistics import fmean


@dataclass(frozen=True)
class MatchTeamStatistics:
    goals_for: float
    goals_against: float
    shots_for: float
    shots_against: float
    shots_inside_box_for: float
    possession_pct: float
    pass_accuracy_pct: float
    corners_for: float
    fouls_for: float


@dataclass(frozen=True)
class TeamRecentFeatureSet:
    matches_used: int
    avg_goals_for: float
    avg_goals_against: float
    avg_goal_difference: float
    avg_shot_difference: float
    avg_shots_inside_box: float
    avg_possession_pct: float
    avg_pass_accuracy_pct: float
    avg_corners: float
    avg_fouls: float


@dataclass(frozen=True)
class TeamFeatureComparison:
    attack_edge: float
    defense_edge: float
    goal_difference_edge: float
    shot_edge: float
    box_shot_edge: float
    possession_edge: float
    pass_accuracy_edge: float
    corner_edge: float
    foul_edge: float


def build_team_recent_features(
    matches: list[MatchTeamStatistics],
    *,
    window: int = 10,
) -> TeamRecentFeatureSet:
    recent_matches = matches[-window:]
    if not recent_matches:
        return TeamRecentFeatureSet(
            matches_used=0,
            avg_goals_for=0.0,
            avg_goals_against=0.0,
            avg_goal_difference=0.0,
            avg_shot_difference=0.0,
            avg_shots_inside_box=0.0,
            avg_possession_pct=0.0,
            avg_pass_accuracy_pct=0.0,
            avg_corners=0.0,
            avg_fouls=0.0,
        )

    return TeamRecentFeatureSet(
        matches_used=len(recent_matches),
        avg_goals_for=_mean(match.goals_for for match in recent_matches),
        avg_goals_against=_mean(match.goals_against for match in recent_matches),
        avg_goal_difference=_mean(match.goals_for - match.goals_against for match in recent_matches),
        avg_shot_difference=_mean(match.shots_for - match.shots_against for match in recent_matches),
        avg_shots_inside_box=_mean(match.shots_inside_box_for for match in recent_matches),
        avg_possession_pct=_mean(match.possession_pct for match in recent_matches),
        avg_pass_accuracy_pct=_mean(match.pass_accuracy_pct for match in recent_matches),
        avg_corners=_mean(match.corners_for for match in recent_matches),
        avg_fouls=_mean(match.fouls_for for match in recent_matches),
    )


def compare_team_features(home: TeamRecentFeatureSet, away: TeamRecentFeatureSet) -> TeamFeatureComparison:
    return TeamFeatureComparison(
        attack_edge=round(home.avg_goals_for - away.avg_goals_for, 4),
        defense_edge=round(away.avg_goals_against - home.avg_goals_against, 4),
        goal_difference_edge=round(home.avg_goal_difference - away.avg_goal_difference, 4),
        shot_edge=round(home.avg_shot_difference - away.avg_shot_difference, 4),
        box_shot_edge=round(home.avg_shots_inside_box - away.avg_shots_inside_box, 4),
        possession_edge=round(home.avg_possession_pct - away.avg_possession_pct, 4),
        pass_accuracy_edge=round(home.avg_pass_accuracy_pct - away.avg_pass_accuracy_pct, 4),
        corner_edge=round(home.avg_corners - away.avg_corners, 4),
        foul_edge=round(home.avg_fouls - away.avg_fouls, 4),
    )


def _mean(values) -> float:
    return round(fmean(values), 4)
