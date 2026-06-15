from __future__ import annotations

from typing import Any

from app.schemas.site import (
    AboutFeatureDetailResponse,
    AiPredictionsResponse,
    AiPredictionRowResponse,
    FeaturedMatchResponse,
    HeroStatResponse,
    LiveAnalysisResponse,
    LiveCenterResponse,
    LiveHeatMapResponse,
    LiveMatchResponse,
    LiveTeamShapeResponse,
    LiveTimelineResponse,
    MatchReportResponse,
    ModelNoteResponse,
    PredictionProbabilityResponse,
    PredictionBoardResponse,
    PredictionRowResponse,
    ProReportListResponse,
    ProReportResponse,
    ReportSectionResponse,
    SiteDataStatus,
    SiteSnapshotResponse,
    StatsExportResponse,
    StatsRankingResponse,
    StatsResponse,
    TeamBadgeResponse,
    TodayMatchResponse,
)
from app.services.team_registry import resolve_world_cup_team


_RANKS = {
    "ARG": "FIFA #1",
    "ALG": "FIFA #36",
    "MEX": "FIFA #15",
    "FRA": "FIFA #2",
    "AUS": "FIFA #24",
    "ESP": "FIFA #8",
    "GER": "FIFA #16",
    "BRA": "FIFA #5",
    "SWE": "FIFA #28",
    "POR": "FIFA #7",
    "GHA": "FIFA #61",
    "SRB": "FIFA #32",
    "ENG": "FIFA #4",
    "NED": "FIFA #6",
}

_FLAG_KEYS = {
    "ARG": "argentina",
    "ALG": "algeria",
    "MEX": "mexico",
    "FRA": "france",
    "AUS": "australia",
    "ESP": "spain",
    "GER": "germany",
    "BRA": "brazil",
    "SWE": "sweden",
    "POR": "portugal",
    "GHA": "ghana",
    "SRB": "serbia",
    "ENG": "england",
    "NED": "netherlands",
}


class SiteDataService:
    def snapshot(self) -> SiteSnapshotResponse:
        today_matches = self.today_matches()
        live_matches = self.live_matches()
        prediction_rows = self.prediction_rows()
        return SiteSnapshotResponse(
            data_status=SiteDataStatus(source="backend", blockers=["GPT sourced prediction required before showing match leans"]),
            navigationItems=[
                {"label": "Matches", "href": "/matches"},
                {"label": "Live", "href": "/live"},
                {"label": "AI Predictions", "href": "/ai-predictions"},
                {"label": "Pro Reports", "href": "/pro-reports"},
                {"label": "Stats", "href": "/stats"},
                {"label": "About", "href": "/about"},
            ],
            heroStats=[
                HeroStatResponse(value=str(len(today_matches)), label="Matches Today", accent="green"),
                HeroStatResponse(value="Pending", label="Live Source Status", accent="teal"),
                HeroStatResponse(value="Pending", label="High Confidence Picks", accent="green"),
                HeroStatResponse(value="Pending", label="Reports Available", accent="gold"),
            ],
            featuredMatch=FeaturedMatchResponse(
                venue="Lusail Stadium, Qatar",
                time="3:00 PM ET",
                confidence=0,
                aiLean="Source check",
                watchScore=0,
                goalPotential="Pending",
                upsetRisk="Pending",
                upsetChance="--",
                reportStatus="Locked",
                home=self.team("ARG"),
                away=self.team("ALG"),
            ),
            todayMatches=today_matches,
            liveMatches=live_matches,
            predictionRows=prediction_rows,
            proReports=self.pro_reports(),
            trustedBrands=["Opta", "StatsBomb", "FIFA", "Wyscout"],
        )

    def ai_predictions(self) -> AiPredictionsResponse:
        return AiPredictionsResponse(
            rows=[
                self.sourced_preview_row("Argentina vs Algeria", "Group J • Opening Match", ["argentina", "algeria"]),
                self.sourced_preview_row("France vs Australia", "Group D • 11:00 AM", ["france", "australia"]),
                self.sourced_preview_row("Spain vs Germany", "Group E • 2:00 PM", ["spain", "germany"]),
                self.sourced_preview_row("Brazil vs Serbia", "Group G • 5:00 PM", ["brazil", "serbia"]),
                self.sourced_preview_row("Portugal vs Ghana", "Group H • 8:00 PM", ["portugal", "ghana"]),
            ]
        )

    def match_report(self, slug: str) -> MatchReportResponse:
        report = self._report_index().get(slug, self._report_index()["argentina-vs-algeria"])
        return MatchReportResponse(
            slug=slug,
            title=report["title"],
            status="preview",
            summary=report["summary"],
            sections=[
                ReportSectionResponse(heading="Model Lean", body=report["lean"]),
                ReportSectionResponse(heading="Risk Window", body=report["risk"]),
                ReportSectionResponse(heading="Tactical Angle", body=report["tactical"]),
            ],
            sources=["team-form-index", "match-context-model", "tournament-schedule-feed"],
        )

    def about_feature_detail(self, slug: str) -> AboutFeatureDetailResponse:
        details = {
            "ai-powered-predictions": AboutFeatureDetailResponse(
                slug="ai-powered-predictions",
                title="AI-Powered Predictions",
                summary="Prediction previews are generated only after the sourced GPT flow has enough current match context to explain its limits.",
                bullets=[
                    "Current source review before any match read",
                    "Lineup and availability checks stay pending until sourced",
                    "Unverified probabilities remain hidden instead of filled with estimates",
                ],
            ),
            "live-match-intelligence": AboutFeatureDetailResponse(
                slug="live-match-intelligence",
                title="Live Match Intelligence",
                summary="Live views turn match events into momentum, territory, and tactical context while the game is still unfolding.",
                bullets=[
                    "In-game event timeline and momentum shifts",
                    "Current probability movement by match phase",
                    "Player heat-map and team-shape context",
                ],
            ),
            "pro-reports": AboutFeatureDetailResponse(
                slug="pro-reports",
                title="Pro Reports",
                summary="Report content expands the match preview into structured tactical notes, risk windows, and decision-support context.",
                bullets=[
                    "Match, team, and tournament report categories",
                    "Preview-to-full-report content structure",
                    "Source labels for model and data inputs",
                ],
            ),
            "trusted-data-infrastructure": AboutFeatureDetailResponse(
                slug="trusted-data-infrastructure",
                title="Trusted Data Infrastructure",
                summary="Backend data services keep the frontend supplied with consistent match, report, live, and stats contracts.",
                bullets=[
                    "Backend-first site snapshot and secondary-page APIs",
                    "Validated team registry and flag metadata",
                    "Exportable stats and report data contracts",
                ],
            ),
            "smarter-match-discovery": AboutFeatureDetailResponse(
                slug="smarter-match-discovery",
                title="Smarter Match Discovery",
                summary="Discovery surfaces fixtures by watch score, model confidence, storylines, and live relevance.",
                bullets=[
                    "Curated match lists for today and live states",
                    "Watch score, confidence, and risk labels",
                    "Direct paths into match reports and live center",
                ],
            ),
            "faster-in-game-context": AboutFeatureDetailResponse(
                slug="faster-in-game-context",
                title="Faster In-Game Context",
                summary="Live center endpoints provide compact match context without forcing users to inspect raw event feeds.",
                bullets=[
                    "Timeline, probabilities, and AI cards",
                    "Related live match recommendations",
                    "Focused deep links for analysis and team shape",
                ],
            ),
            "better-decision-support": AboutFeatureDetailResponse(
                slug="better-decision-support",
                title="Better Decision Support",
                summary="The product presents probabilities as research context, with risk and uncertainty visible rather than hidden.",
                bullets=[
                    "Prediction board and model notes",
                    "Risk windows and confidence levels",
                    "No guarantee language in model outputs",
                ],
            ),
            "professional-level-insight": AboutFeatureDetailResponse(
                slug="professional-level-insight",
                title="Professional-Level Insight",
                summary="Reports and live intelligence are organized for analysts, media workflows, and serious football research.",
                bullets=[
                    "Structured tactical sections",
                    "Reusable report library categories",
                    "Stats exports for deeper analysis",
                ],
            ),
        }
        return details.get(slug, details["ai-powered-predictions"])

    def prediction_board(self) -> PredictionBoardResponse:
        return PredictionBoardResponse(rows=self.ai_predictions().rows, modelNotes=self.model_notes())

    def model_notes(self) -> list[ModelNoteResponse]:
        return [
            ModelNoteResponse(slug="form-trend", title="Form Trend", body="Recent form context is reviewed only after the source check is complete.", detail="The analyst flow checks current results, squad context, and source freshness before showing a match read."),
            ModelNoteResponse(slug="lineup-sensitivity", title="Lineup Sensitivity", body="Lineup impact stays pending until current availability is sourced.", detail="Availability notes are held back until the sourced GPT flow confirms relevant team news."),
            ModelNoteResponse(slug="market-divergence", title="Market Divergence", body="Market comparison is shown only when verified source data is available.", detail="Pricing context is treated as review material and is not shown without current source verification."),
            ModelNoteResponse(slug="weather-impact", title="Weather Impact", body="Weather impact remains pending until venue conditions are verified.", detail="Venue context is displayed after source checks confirm conditions are relevant to the match."),
        ]

    def pro_report_list(self, category: str = "all", sort: str = "relevant") -> ProReportListResponse:
        reports = [
            {
                "slug": "argentina-vs-algeria",
                "category": "match",
                "type": "Match Reports",
                **report.model_dump(),
            }
            for report in self.pro_reports()
        ]
        reports[1]["category"] = "team"
        reports[1]["type"] = "Team Reports"
        reports[2]["category"] = "team"
        reports[2]["type"] = "Team Reports"
        reports[3]["category"] = "tournament"
        reports[3]["type"] = "Tournament Reports"
        if category != "all":
            reports = [report for report in reports if report["category"] == category]
        if sort == "pages":
            reports = sorted(reports, key=lambda report: int(report["pages"]), reverse=True)
        return ProReportListResponse(filters={"category": category, "sort": sort}, reports=reports)

    def stats(self) -> StatsResponse:
        return StatsResponse(
            overviewCards=[
                {"label": "Total Goals", "value": "Pending", "note": "Awaiting verified source feed", "accent": "green"},
                {"label": "Avg Goals per Match", "value": "--", "note": "Shown after source sync", "accent": "green"},
                {"label": "Matches Played", "value": "Pending", "note": "Fixture feed required", "accent": "white"},
                {"label": "Yellow Cards", "value": "--", "note": "Discipline feed pending", "accent": "green"},
                {"label": "Red Cards", "value": "--", "note": "Discipline feed pending", "accent": "green"},
            ],
            statsData={
                "possession": [["Argentina", "argentina", 0], ["France", "france", 0], ["Spain", "spain", 0], ["Brazil", "brazil", 0], ["Portugal", "portugal", 0]],
                "scorers": [["Source check pending", "TBD", "france", 0, 0, 0], ["Source check pending", "TBD", "argentina", 0, 0, 0], ["Source check pending", "TBD", "spain", 0, 0, 0], ["Source check pending", "TBD", "brazil", 0, 0, 0], ["Source check pending", "TBD", "portugal", 0, 0, 0]],
                "distribution": [["0-15", 0], ["16-30", 0], ["31-45+", 0], ["46-60", 0], ["61-75", 0], ["76-90+", 0]],
                "setPieces": [["Argentina", "argentina", 0, 0, "Pending"], ["France", "france", 0, 0, "Pending"], ["Spain", "spain", 0, 0, "Pending"], ["Brazil", "brazil", 0, 0, "Pending"], ["Portugal", "portugal", 0, 0, "Pending"]],
            },
            possessionLeaders=[
                {"rank": 1, "team": "Argentina", "code": "ARG", "value": 0},
                {"rank": 2, "team": "France", "code": "FRA", "value": 0},
                {"rank": 3, "team": "Spain", "code": "ESP", "value": 0},
                {"rank": 4, "team": "Brazil", "code": "BRA", "value": 0},
                {"rank": 5, "team": "Portugal", "code": "POR", "value": 0},
            ],
            topScorers=[
                {"rank": 1, "player": "Source check pending", "team": "TBD", "goals": 0},
                {"rank": 2, "player": "Source check pending", "team": "TBD", "goals": 0},
                {"rank": 3, "player": "Source check pending", "team": "TBD", "goals": 0},
                {"rank": 4, "player": "Source check pending", "team": "TBD", "goals": 0},
                {"rank": 5, "player": "Source check pending", "team": "TBD", "goals": 0},
            ],
        )

    def stats_ranking(self, kind: str) -> StatsRankingResponse:
        stats = self.stats()
        if kind == "players":
            rows = [
                {"rank": index + 1, "label": row[0], "team": row[1], "value": row[3], "metric": "goals", "xg": row[5]}
                for index, row in enumerate(stats.statsData["scorers"])
            ]
        elif kind == "possession":
            rows = [
                {"rank": index + 1, "label": row[0], "team": row[1], "value": row[2], "metric": "possession"}
                for index, row in enumerate(stats.statsData["possession"])
            ]
        elif kind == "set-pieces":
            rows = [
                {"rank": index + 1, "label": row[0], "team": row[1], "value": row[2], "metric": "goals", "efficiency": row[4]}
                for index, row in enumerate(stats.statsData["setPieces"])
            ]
        else:
            rows = [
                {"rank": index + 1, "label": row[0], "team": row[1], "value": row[2], "metric": "conversion"}
                for index, row in enumerate([["Argentina", "argentina", "Pending"], ["France", "france", "Pending"], ["Spain", "spain", "Pending"], ["Brazil", "brazil", "Pending"], ["Portugal", "portugal", "Pending"]])
            ]
        return StatsRankingResponse(kind=kind, rows=rows)

    def stats_export(self) -> StatsExportResponse:
        stats = self.stats()
        return StatsExportResponse(
            data={
                "overviewCards": stats.overviewCards,
                "statsData": stats.statsData,
                "possessionLeaders": stats.possessionLeaders,
                "topScorers": stats.topScorers,
            }
        )

    def live_center(self, slug: str) -> LiveCenterResponse:
        neutral_momentum = ["neutral"] * 16
        return LiveCenterResponse(
            match={
                "minute": "Source check",
                "period": "Pending",
                "group": "Group F",
                "venue": "Stadium 974",
                "weather": "Source status",
                "temperature": "--",
                "home": {"code": "BRA", "name": "Brazil", "flag": "/assets/live-center/flags/flag-brazil.png", "color": "green"},
                "away": {"code": "SWE", "name": "Sweden", "flag": "/assets/live-center/flags/flag-sweden.png", "color": "red"},
                "homeScore": 0,
                "awayScore": 0,
                "momentum": neutral_momentum,
                "stats": [
                    {"label": "Possession", "homeValue": "--", "awayValue": "--", "visual": "donut"},
                    {"label": "Shots", "homeValue": "--", "awayValue": "--", "visual": "shots"},
                    {"label": "On Target", "homeValue": "--", "awayValue": "--", "visual": "target"},
                    {"label": "Pass Accuracy", "homeValue": "--", "awayValue": "--", "visual": "accuracy"},
                    {"label": "Corners", "homeValue": "--", "awayValue": "--", "visual": "corner"},
                    {"label": "Fouls", "homeValue": "--", "awayValue": "--", "visual": "foul"},
                ],
            },
            timeline=[
                {"minute": "--", "title": "Live source check pending", "detail": "Verified live events will appear after a current source feed is connected.", "type": "kickoff"},
            ],
            ai={
                "probabilities": {"home": 0, "draw": 0, "away": 0},
                "cards": [
                    {"title": "AI Lean", "value": "Source check", "detail": "Pending", "note": "Requires GPT sourced prediction", "tone": "green"},
                    {"title": "Goal Potential", "value": "--", "detail": "BRA        SWE", "note": "Locked until sourced", "tone": "white"},
                    {"title": "Upset Risk", "value": "Pending", "detail": "--", "note": "Requires sourced evidence", "tone": "green"},
                    {"title": "Prediction Shift", "value": "--", "detail": "Pending", "note": "No sourced live prediction", "tone": "green"},
                ],
            },
            relatedLiveMatches=[
                {"minute": "Source check", "group": "Group C", "venue": "Lusail Stadium", "home": {"code": "ARG", "name": "Argentina", "flag": "/assets/live-center/flags/flag-argentina.png", "color": "green"}, "away": {"code": "MEX", "name": "Mexico", "flag": "/assets/live-center/flags/flag-mexico.png", "color": "red"}, "homeScore": 0, "awayScore": 0, "possession": "--", "shots": "--", "onTarget": "--", "momentum": ["neutral"] * 12},
                {"minute": "Source check", "group": "Group D", "venue": "Al Janoub Stadium", "home": {"code": "FRA", "name": "France", "flag": "/assets/live-center/flags/flag-france.png", "color": "green"}, "away": {"code": "AUS", "name": "Australia", "flag": "/assets/live-center/flags/flag-australia.png", "color": "red"}, "homeScore": 0, "awayScore": 0, "possession": "--", "shots": "--", "onTarget": "--", "momentum": ["neutral"] * 12},
            ],
        )

    def live_heat_map(self, slug: str) -> LiveHeatMapResponse:
        return LiveHeatMapResponse(
            player={"name": "Source check pending", "team": "BRA", "position": "Pending", "score": 0},
            zones=[
                {"zone": "attacking-third", "touches": 0, "intensity": 0},
                {"zone": "half-space", "touches": 0, "intensity": 0},
                {"zone": "central-zone", "touches": 0, "intensity": 0},
                {"zone": "defensive-half", "touches": 0, "intensity": 0},
            ],
        )

    def live_team_shape(self, slug: str) -> LiveTeamShapeResponse:
        return LiveTeamShapeResponse(
            team={"code": "SWE", "name": "Sweden"},
            formation="Pending source verification",
            compactnessScore=0,
            lines=[
                {"line": "defense", "averageDepth": 0, "width": 0},
                {"line": "midfield", "averageDepth": 0, "width": 0},
                {"line": "attack", "averageDepth": 0, "width": 0},
            ],
        )

    def live_analysis(self, slug: str) -> LiveAnalysisResponse:
        return LiveAnalysisResponse(
            slug=slug,
            title="Brazil vs Sweden Source Check",
            sections=[
                ReportSectionResponse(heading="Current Lean", body="Pending until a sourced GPT live analysis is generated."),
                ReportSectionResponse(heading="Pressure Signal", body="Pending source verification. Vigo does not expose inferred live prediction claims without sourced analysis."),
                ReportSectionResponse(heading="Next Watch Point", body="Use the sourced prediction flow before unlocking a professional live recommendation."),
            ],
        )

    def live_timeline(self, slug: str) -> LiveTimelineResponse:
        return LiveTimelineResponse(slug=slug, events=self.live_center(slug).timeline)

    def today_matches(self) -> list[TodayMatchResponse]:
        return [
            TodayMatchResponse(time="3:00 PM ET", group="Group J", venue="Lusail Stadium", confidence=0, watchScore=0, featured=True, home=self.team("ARG"), away=self.team("ALG")),
            TodayMatchResponse(time="6:00 PM ET", group="Group D", venue="Al Janoub Stadium", confidence=0, watchScore=0, home=self.team("FRA"), away=self.team("AUS")),
            TodayMatchResponse(time="9:00 PM ET", group="Group E", venue="Khalifa International Stadium", confidence=0, watchScore=0, home=self.team("ESP"), away=self.team("GER")),
            TodayMatchResponse(time="12:00 AM ET", group="Group F", venue="Stadium 974", confidence=0, watchScore=0, home=self.team("BRA"), away=self.team("SWE")),
            TodayMatchResponse(time="3:00 AM ET", group="Group G", venue="Education City Stadium", confidence=0, watchScore=0, home=self.team("POR"), away=self.team("GHA")),
        ]

    def live_matches(self) -> list[LiveMatchResponse]:
        momentum = ["neutral"] * 9
        return [
            LiveMatchResponse(minute="Source check", group="Group C", venue="Lusail Stadium", home=self.team("ARG"), away=self.team("MEX"), homeScore=0, awayScore=0, possession=[0, 0], shots=[0, 0], onTarget=[0, 0], momentum=momentum),
            LiveMatchResponse(minute="Source check", group="Group D", venue="Al Janoub Stadium", home=self.team("FRA"), away=self.team("AUS"), homeScore=0, awayScore=0, possession=[0, 0], shots=[0, 0], onTarget=[0, 0], momentum=momentum),
            LiveMatchResponse(minute="Source check", group="Group F", venue="Stadium 974", home=self.team("BRA"), away=self.team("SWE"), homeScore=0, awayScore=0, possession=[0, 0], shots=[0, 0], onTarget=[0, 0], momentum=momentum),
        ]

    def prediction_rows(self) -> list[PredictionRowResponse]:
        return [
            self.prediction_row("ARG vs ALG", "3:00 PM ET", "Group J"),
            self.prediction_row("FRA vs AUS", "6:00 PM ET", "Group D"),
            self.prediction_row("ESP vs GER", "9:00 PM ET", "Group E"),
            self.prediction_row("BRA vs SWE", "12:00 AM ET", "Group F"),
            self.prediction_row("POR vs GHA", "3:00 AM ET", "Group G"),
        ]

    def pro_reports(self) -> list[ProReportResponse]:
        return [
            ProReportResponse(badge="Trending", title="Argentina vs Algeria", subtitle="Tactical Match Report", insights=26, pages=18, accent="amber", cover="/assets/reports/argentina-vs-mexico-tactical-report.png", coverPosition="center", coverSize="cover"),
            ProReportResponse(badge="New", title="Brazil's Path to Glory", subtitle="Tournament Analysis", insights=32, pages=24, accent="green", cover="/assets/reports/brazil-path-to-glory-report.png", coverPosition="center", coverSize="cover"),
            ProReportResponse(badge="Popular", title="France Attack Report", subtitle="Offensive Breakdown", insights=19, pages=15, accent="violet", cover="/assets/reports/france-attack-report.png", coverPosition="center", coverSize="cover"),
            ProReportResponse(badge="New", title="England Set Piece Edge", subtitle="Set Piece & Dead Ball Analysis", insights=14, pages=11, accent="red", cover="/assets/reports/england-set-piece-edge-report.png", coverPosition="center", coverSize="cover"),
        ]

    def _report_index(self) -> dict[str, dict[str, str]]:
        return {
            "argentina-vs-algeria": {
                "title": "Argentina vs Algeria",
                "summary": "This report stays in preview mode until a sourced GPT check confirms the current match context.",
                "lean": "Model lean is not shown until the external source check and GPT analysis complete.",
                "risk": "The main risk is treating an unverified or stale fixture as prediction-ready.",
                "tactical": "Use the GPT sourced prediction flow to confirm match timing, squad context, and current availability before unlocking the professional report.",
            },
            "brazil-vs-sweden": {
                "title": "Brazil vs Sweden",
                "summary": "Source check required before exposing a sourced live analysis.",
                "lean": "Pending GPT sourced analysis.",
                "risk": "Pending.",
                "tactical": "Pending sourced match context.",
            },
        }

    def sourced_preview_row(self, match: str, time: str, flags: list[str]) -> AiPredictionRowResponse:
        return AiPredictionRowResponse(
            match=match,
            time=time,
            flags=flags,
            watch="--",
            lean="Source check",
            strength="Pending",
            prob=[0, 0, 0],
            confidence=0,
            risk="Pending",
            riskPct="--",
            goals="--",
            locked=True,
        )

    def prediction_row(self, label: str, time: str, group: str) -> PredictionRowResponse:
        return PredictionRowResponse(
            matchLabel=label,
            time=time,
            group=group,
            watchScore=0,
            aiLean="Source check",
            probabilities=PredictionProbabilityResponse(home=0, draw=0, away=0),
            confidence=0,
            upsetRisk="Pending",
            goalPotential="Pending",
            locked=True,
        )

    def team(self, code: str) -> TeamBadgeResponse:
        team = resolve_world_cup_team(code)
        flag_key = _FLAG_KEYS.get(code, code.lower())
        return TeamBadgeResponse(
            code=code,
            name=team.name if team else code,
            flag=team.emoji if team else "",
            flagUrl=team.flag_url if team else f"https://flagcdn.com/w80/{flag_key}.png",
            fallbackFlagUrl=team.fallback_flag_url if team else None,
            fifaRank=_RANKS.get(code, "FIFA #--"),
            iso2=team.iso2 if team else None,
            confederation=team.confederation if team else None,
        )
