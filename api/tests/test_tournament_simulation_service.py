from app.schemas.prediction import TournamentSimulationRequest, TournamentSimulationTeam
from app.schemas.schedule import ScheduleMatch, WorldCupSchedule
from app.services.tournament_simulation_service import TeamStrengthMap, TournamentSimulationService


class FakeScheduleClient:
    def read_schedule(self):
        return WorldCupSchedule(
            name="World Cup 2026",
            matches=[
                ScheduleMatch(
                    stage="Matchday 1",
                    date="2026-06-11",
                    time="13:00 UTC-6",
                    home_team="Mexico",
                    away_team="South Africa",
                    group_name="Group A",
                    venue="Mexico City",
                ),
                ScheduleMatch(
                    stage="Final",
                    date="2026-07-19",
                    time="15:00 UTC-4",
                    home_team="W101",
                    away_team="W102",
                    venue="New York/New Jersey (East Rutherford)",
                ),
            ],
        )


def test_tournament_simulation_service_rejects_manual_simulation():
    service = TournamentSimulationService()
    payload = TournamentSimulationRequest(
        simulations=200,
        seed=11,
        teams=[
            TournamentSimulationTeam(
                team="Argentina",
                expected_goals_for=1.8,
                expected_goals_against=0.9,
                elo=2050,
            ),
            TournamentSimulationTeam(
                team="France",
                expected_goals_for=1.7,
                expected_goals_against=1.0,
                elo=2010,
            ),
            TournamentSimulationTeam(
                team="Brazil",
                expected_goals_for=1.6,
                expected_goals_against=1.0,
                elo=2000,
            ),
            TournamentSimulationTeam(
                team="England",
                expected_goals_for=1.4,
                expected_goals_against=1.1,
                elo=1940,
            ),
        ],
    )

    try:
        service.simulate(payload)
    except Exception as error:
        assert getattr(error, "status_code") == 410
        assert error.detail["error"]["code"] == "simulation_disabled"
    else:
        raise AssertionError("manual tournament simulation must be disabled")


def test_tournament_simulation_service_builds_seed_teams_from_openfootball_schedule():
    service = TournamentSimulationService(
        schedule_client=FakeScheduleClient(),
        team_strengths=TeamStrengthMap(
            {
                "Mexico": TournamentSimulationTeam(
                    team="Mexico",
                    expected_goals_for=1.42,
                    expected_goals_against=1.08,
                    elo=1835,
                )
            }
        ),
    )

    seed_teams = service.list_seed_teams()

    assert [team.team for team in seed_teams.teams] == ["Mexico"]
    assert seed_teams.teams[0].expected_goals_for == 1.42
    assert seed_teams.teams[0].expected_goals_against == 1.08
    assert seed_teams.teams[0].elo == 1835
    assert seed_teams.source == "openfootball"
    assert seed_teams.readiness.real_team_count == 2
    assert seed_teams.readiness.placeholder_team_count == 2
    assert seed_teams.readiness.required_team_count == 48
    assert seed_teams.readiness.missing_team_count == 46
    assert seed_teams.readiness.is_ready_for_full_worldcup is False
    assert any("placeholder" in warning for warning in seed_teams.warnings)
    assert any("verified API-Football metrics" in warning for warning in seed_teams.warnings)
