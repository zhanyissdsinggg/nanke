from fastapi.testclient import TestClient

from app.main import app


def test_site_snapshot_returns_frontend_home_shapes():
    client = TestClient(app)

    response = client.get("/api/site/snapshot")

    assert response.status_code == 200
    body = response.json()
    assert body["data_status"]["source"] == "backend"
    assert "GPT sourced prediction required before showing match leans" in body["data_status"]["blockers"]
    assert body["featuredMatch"]["home"]["code"] == "ARG"
    assert body["featuredMatch"]["away"]["code"] == "ALG"
    assert body["featuredMatch"]["aiLean"] == "Source check"
    assert body["featuredMatch"]["confidence"] == 0
    assert any(stat["label"] == "High Confidence Picks" and stat["value"] == "Pending" for stat in body["heroStats"])
    assert any(stat["label"] == "Reports Available" and stat["value"] == "Pending" for stat in body["heroStats"])
    assert len(body["todayMatches"]) >= 5
    assert len(body["liveMatches"]) >= 3
    assert len(body["predictionRows"]) >= 5
    assert len(body["proReports"]) >= 4


def test_site_ai_predictions_matches_current_ui_contract():
    client = TestClient(app)

    response = client.get("/api/site/ai-predictions")

    assert response.status_code == 200
    row = response.json()["rows"][0]
    assert set(row) >= {
        "match",
        "time",
        "flags",
        "watch",
        "lean",
        "strength",
        "prob",
        "confidence",
        "risk",
        "riskPct",
        "goals",
        "locked",
    }
    assert row["locked"] is True
    assert row["lean"] == "Source check"
    assert row["strength"] == "Pending"
    assert row["prob"] == [0, 0, 0]


def test_site_stats_matches_current_stats_page_contract():
    client = TestClient(app)

    response = client.get("/api/site/stats")

    assert response.status_code == 200
    body = response.json()
    assert body["overviewCards"][0]["label"] == "Total Goals"
    assert body["overviewCards"][0]["value"] == "Pending"
    assert body["statsData"]["possession"][0][2] == 0
    assert body["statsData"]["scorers"][0][0] == "Source check pending"


def test_site_live_center_returns_match_detail_contract():
    client = TestClient(app)

    response = client.get("/api/site/live-center/brazil-vs-sweden")

    assert response.status_code == 200
    body = response.json()
    assert body["match"]["home"]["code"] == "BRA"
    assert body["match"]["away"]["code"] == "SWE"
    assert body["ai"]["probabilities"] == {"home": 0, "draw": 0, "away": 0}
    assert body["ai"]["cards"][0]["value"] == "Source check"
    assert body["timeline"][0]["type"] == "kickoff"
    assert len(body["relatedLiveMatches"]) >= 2


def test_site_live_surfaces_do_not_expose_unsourced_match_events():
    client = TestClient(app)

    snapshot = client.get("/api/site/snapshot").json()
    live_center = client.get("/api/site/live-center/brazil-vs-sweden").json()
    heat_map = client.get("/api/site/live-center/brazil-vs-sweden/heat-map").json()
    team_shape = client.get("/api/site/live-center/brazil-vs-sweden/team-shape").json()

    serialized = str(
        {
            "liveMatches": snapshot["liveMatches"],
            "liveCenterMatch": live_center["match"],
            "timeline": live_center["timeline"],
            "relatedLiveMatches": live_center["relatedLiveMatches"],
            "heatMap": heat_map,
            "teamShape": team_shape,
        }
    )

    for unsourced_value in [
        "68'",
        "45+2'",
        "32'",
        "Yellow Card",
        "Dangerous Attack",
        "Shot on Target",
        "Vinícius",
        "4-4-2",
    ]:
        assert unsourced_value not in serialized

    assert all(match["minute"] == "Source check" for match in snapshot["liveMatches"])
    assert all(match["homeScore"] == 0 and match["awayScore"] == 0 for match in snapshot["liveMatches"])
    assert all(match["possession"] == [0, 0] for match in snapshot["liveMatches"])
    assert live_center["match"]["period"] == "Pending"
    assert live_center["match"]["stats"][0]["homeValue"] == "--"
    assert live_center["timeline"][0]["title"] == "Live source check pending"
    assert heat_map["player"]["name"] == "Source check pending"
    assert team_shape["formation"] == "Pending source verification"


def test_site_match_report_returns_preview_contract():
    client = TestClient(app)

    response = client.get("/api/site/match-reports/argentina-vs-algeria")

    assert response.status_code == 200
    body = response.json()
    assert body["slug"] == "argentina-vs-algeria"
    assert body["title"] == "Argentina vs Algeria"
    assert body["status"] in {"preview", "full"}
    assert len(body["sections"]) >= 3
    assert body["sections"][0]["heading"]


def test_site_prediction_board_returns_full_rows_and_model_notes():
    client = TestClient(app)

    response = client.get("/api/site/prediction-board")

    assert response.status_code == 200
    body = response.json()
    assert len(body["rows"]) >= 5
    assert len(body["modelNotes"]) >= 4
    assert body["modelNotes"][0]["slug"] == "form-trend"
    note_copy = " ".join(f"{note['body']} {note['detail']}" for note in body["modelNotes"])
    assert "probability" not in note_copy.lower()
    assert "confidence materially" not in note_copy.lower()
    assert "market odds" not in note_copy.lower()


def test_site_pro_reports_supports_category_and_sort_contract():
    client = TestClient(app)

    response = client.get("/api/site/pro-reports?category=team&sort=pages")

    assert response.status_code == 200
    body = response.json()
    assert body["filters"]["category"] == "team"
    assert body["filters"]["sort"] == "pages"
    assert len(body["reports"]) >= 1
    assert all("slug" in report for report in body["reports"])


def test_site_stats_ranking_and_export_contracts():
    client = TestClient(app)

    ranking_response = client.get("/api/site/stats/rankings/players")
    export_response = client.get("/api/site/stats/export")

    assert ranking_response.status_code == 200
    ranking = ranking_response.json()
    assert ranking["kind"] == "players"
    assert len(ranking["rows"]) >= 5
    assert set(ranking["rows"][0]) >= {"rank", "label", "team", "value"}
    assert export_response.status_code == 200
    exported = export_response.json()
    assert exported["format"] == "json"
    assert "overviewCards" in exported["data"]


def test_site_live_center_deep_detail_contracts():
    client = TestClient(app)

    heat_map = client.get("/api/site/live-center/brazil-vs-sweden/heat-map")
    team_shape = client.get("/api/site/live-center/brazil-vs-sweden/team-shape")
    analysis = client.get("/api/site/live-center/brazil-vs-sweden/analysis")
    timeline = client.get("/api/site/live-center/brazil-vs-sweden/timeline")

    assert heat_map.status_code == 200
    assert heat_map.json()["player"]["name"] == "Source check pending"
    assert len(heat_map.json()["zones"]) >= 4
    assert team_shape.status_code == 200
    assert team_shape.json()["team"]["code"] == "SWE"
    assert team_shape.json()["formation"] == "Pending source verification"
    assert analysis.status_code == 200
    assert len(analysis.json()["sections"]) >= 3
    assert analysis.json()["title"] == "Brazil vs Sweden Source Check"
    assert timeline.status_code == 200
    assert timeline.json()["events"][0]["title"] == "Live source check pending"


def test_site_about_feature_detail_returns_backend_content():
    client = TestClient(app)

    response = client.get("/api/site/about/features/ai-powered-predictions")

    assert response.status_code == 200
    body = response.json()
    assert body["slug"] == "ai-powered-predictions"
    assert body["title"] == "AI-Powered Predictions"
    assert body["summary"]
    assert len(body["bullets"]) >= 3
