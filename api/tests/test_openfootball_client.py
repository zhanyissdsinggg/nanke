from pathlib import Path

from app.connectors.openfootball_client import OpenFootballClient


def test_openfootball_client_reads_worldcup_schedule():
    path = Path(__file__).parents[2] / "data" / "openfootball" / "worldcup-2026.json"
    client = OpenFootballClient(path)

    schedule = client.read_schedule()

    assert schedule.name == "World Cup 2026"
    assert len(schedule.matches) == 2
    assert schedule.matches[0].stage == "Matchday 1"
    assert schedule.matches[0].home_team == "Mexico"
    assert schedule.matches[0].away_team == "South Africa"
    assert schedule.matches[0].group_name == "Group A"
    assert schedule.matches[0].venue == "Mexico City"
