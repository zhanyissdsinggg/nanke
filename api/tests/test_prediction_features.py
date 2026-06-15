from app.prediction.features import (
    MatchTeamStatistics,
    TeamRecentFeatureSet,
    build_team_recent_features,
    compare_team_features,
)


def test_build_team_recent_features_uses_last_ten_matches():
    matches = [
        MatchTeamStatistics(
            goals_for=index,
            goals_against=index - 1,
            shots_for=10 + index,
            shots_against=8 + index,
            shots_inside_box_for=6 + index,
            possession_pct=50 + index,
            pass_accuracy_pct=80 + index,
            corners_for=4 + index,
            fouls_for=9 + index,
        )
        for index in range(1, 12)
    ]

    features = build_team_recent_features(matches)

    assert features.matches_used == 10
    assert features.avg_goals_for == 6.5
    assert features.avg_goals_against == 5.5
    assert features.avg_goal_difference == 1.0
    assert features.avg_shot_difference == 2.0
    assert features.avg_shots_inside_box == 12.5
    assert features.avg_possession_pct == 56.5
    assert features.avg_pass_accuracy_pct == 86.5
    assert features.avg_corners == 10.5
    assert features.avg_fouls == 15.5


def test_compare_team_features_returns_attack_and_style_differentials():
    home = TeamRecentFeatureSet(
        matches_used=10,
        avg_goals_for=2.1,
        avg_goals_against=0.9,
        avg_goal_difference=1.2,
        avg_shot_difference=4.0,
        avg_shots_inside_box=8.0,
        avg_possession_pct=58.0,
        avg_pass_accuracy_pct=86.0,
        avg_corners=6.0,
        avg_fouls=10.0,
    )
    away = TeamRecentFeatureSet(
        matches_used=10,
        avg_goals_for=1.2,
        avg_goals_against=1.4,
        avg_goal_difference=-0.2,
        avg_shot_difference=1.0,
        avg_shots_inside_box=5.5,
        avg_possession_pct=49.0,
        avg_pass_accuracy_pct=81.0,
        avg_corners=4.0,
        avg_fouls=13.0,
    )

    comparison = compare_team_features(home, away)

    assert comparison.attack_edge == 0.9
    assert comparison.defense_edge == 0.5
    assert comparison.goal_difference_edge == 1.4
    assert comparison.shot_edge == 3.0
    assert comparison.box_shot_edge == 2.5
    assert comparison.possession_edge == 9.0
    assert comparison.pass_accuracy_edge == 5.0
    assert comparison.corner_edge == 2.0
    assert comparison.foul_edge == -3.0
