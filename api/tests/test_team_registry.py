from app.services.team_registry import get_world_cup_teams, resolve_world_cup_team


def test_world_cup_team_registry_includes_local_and_remote_flags():
    teams = {team.fifa_code: team for team in get_world_cup_teams()}

    assert teams["ARG"].flag_url == "https://flagcdn.com/ar.svg"
    assert teams["USA"].flag_url == "https://flagcdn.com/us.svg"
    assert teams["ENG"].flag_url == "https://flagcdn.com/gb-eng.svg"


def test_resolve_world_cup_team_accepts_codes_and_aliases():
    assert resolve_world_cup_team("Mexico").fifa_code == "MEX"
    assert resolve_world_cup_team("South Korea").fifa_code == "KOR"
    assert resolve_world_cup_team("United States of America").fifa_code == "USA"
    assert resolve_world_cup_team("Côte d'Ivoire").fifa_code == "CIV"
