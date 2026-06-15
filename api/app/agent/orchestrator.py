from app.agent.access_policy import AgentAccessPolicy
from app.agent.external_search import AgentExternalSearch
from app.agent.gpt_search_prediction import GptSearchPredictionService
from app.agent.intent_parser import AgentIntent, AgentIntentParser
from app.agent.match_context import MatchContextBuilder
from app.agent.match_discovery import MatchDiscovery
import re

from fastapi import HTTPException

from app.agent.response_models import AgentAction, AgentCard, AgentCardItem, AgentSource, StructuredAgentResponse
from app.db.models import AgentReport


PREMIUM_CHECKOUT_HREF = "/checkout?product=premium-predictions"


class AgentOrchestrator:
    def __init__(
        self,
        intent_parser: AgentIntentParser,
        external_search: AgentExternalSearch,
        access_policy: AgentAccessPolicy,
        match_discovery: MatchDiscovery | None = None,
        gpt_prediction_service=None,
        gpt_search_prediction_service: GptSearchPredictionService | None = None,
    ) -> None:
        self.intent_parser = intent_parser
        self.external_search = external_search
        self.access_policy = access_policy
        self.match_discovery = match_discovery
        self.gpt_prediction_service = gpt_prediction_service
        self.gpt_search_prediction_service = gpt_search_prediction_service

    def handle(self, message: str, conversation_id: str, db, user=None) -> StructuredAgentResponse:
        parsed = self.intent_parser.parse(message)
        access = self.access_policy.access_for_user(db, user)

        if parsed.intent == AgentIntent.PRICING:
            return StructuredAgentResponse(
                type="pricing_prompt",
                title="Choose a plan",
                summary="Free gives limited Agent previews. Pro unlocks full professional reports with recommendations, confidence, risk, and sources.",
                access_tier=access.tier,
                free_messages_remaining=access.free_messages_remaining,
                actions=[AgentAction(label="See plans", href=PREMIUM_CHECKOUT_HREF)],
            )

        if parsed.intent == AgentIntent.ACCOUNT:
            return StructuredAgentResponse(
                type="account_summary",
                title="Your account",
                summary="Sign in to view usage, unlocked reports, and plan status.",
                access_tier=access.tier,
                free_messages_remaining=access.free_messages_remaining,
                actions=[AgentAction(label="Open account", href="/account")],
            )

        if parsed.intent == AgentIntent.FIND_MATCHES and self.match_discovery is not None:
            discovery = self.match_discovery.discover(parsed.query)
            if not discovery.available:
                return StructuredAgentResponse(
                    type="match_discovery_unavailable",
                    title="Match discovery is unavailable",
                    summary="I could not search real fixtures right now. No prediction candidates were generated.",
                    access_tier=access.tier,
                    free_messages_remaining=access.free_messages_remaining,
                    cards=[AgentCard(title="Reason", items=[AgentCardItem(label="Status", value=discovery.unavailable_reason or "unavailable")])],
                    actions=[AgentAction(label="Try Agent chat", action="retry")],
                )
            if not discovery.matches:
                return StructuredAgentResponse(
                    type="match_discovery_empty",
                    title="No prediction-ready matches found",
                    summary="I searched real fixtures but did not find candidate matches for that request.",
                    access_tier=access.tier,
                    free_messages_remaining=access.free_messages_remaining,
                    cards=[AgentCard(title="Search result", items=[AgentCardItem(label="Matches", value="0")])],
                )
            ready_matches = [match for match in discovery.matches if match.readiness == "ready"]
            has_ready_matches = bool(ready_matches)
            return StructuredAgentResponse(
                type="match_discovery",
                title="Prediction-ready match candidates" if has_ready_matches else "Real matches found, data still incomplete",
                summary=(
                    "I found real fixture candidates. Choose one to generate a professional report."
                    if has_ready_matches
                    else "I found real fixtures, but they do not yet have enough team statistics for a professional prediction report."
                ),
                access_tier=access.tier,
                free_messages_remaining=access.free_messages_remaining,
                cards=[
                    AgentCard(
                        title=f"{match.home_team} vs {match.away_team}",
                        body=f"{match.competition} · {match.status}",
                        items=[
                            AgentCardItem(label="Fixture", value=match.fixture_id),
                            AgentCardItem(label="Readiness", value="Ready" if match.readiness == "ready" else "Data incomplete"),
                            AgentCardItem(label="Missing data", value=", ".join(match.missing_data) if match.missing_data else "None"),
                        ],
                        actions=[
                            AgentAction(
                                label="Generate report",
                                action="generate_report",
                                fixture_id=match.fixture_id,
                                message=f"Predict fixture_id={match.fixture_id}",
                            )
                        ] if match.readiness == "ready" else [],
                    )
                    for match in discovery.matches
                ],
                actions=[AgentAction(label="Generate report", action="generate_report")] if has_ready_matches else [],
                sources=[source for match in discovery.matches for source in match.sources],
            )

        if parsed.intent == AgentIntent.GENERATE_REPORT and not _fixture_id_from_query(parsed.query):
            if not self.access_policy.can_use_agent(access):
                return StructuredAgentResponse(
                    type="usage_limit_reached",
                    title="Free messages used today",
                    summary="Your free Agent messages for today have been used. Upgrade to Pro for professional reports and unlimited Agent access.",
                    access_tier=access.tier,
                    free_messages_remaining=access.free_messages_remaining,
                    locked=True,
                    cards=[AgentCard(title="Usage", items=[AgentCardItem(label="Free messages remaining", value="0")])],
                    actions=[AgentAction(label="Upgrade to Pro", href=PREMIUM_CHECKOUT_HREF)],
                )
            if self.gpt_search_prediction_service is None:
                if self.match_discovery is not None:
                    discovery = self.match_discovery.discover(parsed.query)
                    if discovery.available and discovery.matches:
                        ready_matches = [match for match in discovery.matches if match.readiness == "ready"]
                        return StructuredAgentResponse(
                            type="match_selection_required",
                            title="Choose a verified real match",
                            summary=(
                                "I found real fixture candidates. Choose one to generate a professional report."
                                if ready_matches
                                else "I found real fixtures, but they do not yet have enough team statistics for a professional prediction report."
                            ),
                            access_tier=access.tier,
                            free_messages_remaining=access.free_messages_remaining,
                            locked=not self.access_policy.can_view_recommendation(access),
                            cards=[
                                AgentCard(
                                    title=f"{match.home_team} vs {match.away_team}",
                                    body=f"{match.competition} · {match.status}",
                                    items=[
                                        AgentCardItem(label="Fixture", value=match.fixture_id),
                                        AgentCardItem(label="Readiness", value="Ready" if match.readiness == "ready" else "Data incomplete"),
                                        AgentCardItem(label="Missing data", value=", ".join(match.missing_data) if match.missing_data else "None"),
                                    ],
                                    actions=[
                                        AgentAction(
                                            label="Generate report",
                                            action="generate_report",
                                            fixture_id=match.fixture_id,
                                            message=f"Predict fixture_id={match.fixture_id}",
                                        )
                                    ] if match.readiness == "ready" else [],
                                )
                                for match in discovery.matches
                            ],
                            actions=[AgentAction(label="Find matches", action="find_matches", message="Find prediction-ready matches today")],
                            sources=[source for match in discovery.matches for source in match.sources],
                        )
                return StructuredAgentResponse(
                    type="match_selection_required",
                    title="Choose a real match first",
                    summary="I need either GPT web search or a verified fixture before generating a prediction report.",
                    access_tier=access.tier,
                    free_messages_remaining=access.free_messages_remaining,
                    locked=not self.access_policy.can_view_recommendation(access),
                    cards=[
                        AgentCard(
                            title="Required next step",
                            items=[
                                AgentCardItem(label="Ask", value="Find prediction-ready matches today"),
                                AgentCardItem(label="Reason", value="No GPT search prediction service is configured"),
                            ],
                        )
                    ],
                    actions=[AgentAction(label="Find matches", action="find_matches", message="Find prediction-ready matches today")],
                )
            prediction = self.gpt_search_prediction_service.predict(parsed.query)
            if not prediction.available:
                return StructuredAgentResponse(
                    type="gpt_search_prediction_unavailable",
                    title="Sourced prediction is unavailable",
                    summary="GPT search could not verify enough external football information to generate a reliable prediction.",
                    access_tier=access.tier,
                    free_messages_remaining=access.free_messages_remaining,
                    cards=[
                        AgentCard(
                            title="Reason",
                            items=[AgentCardItem(label="Status", value=prediction.unavailable_reason or "unavailable")],
                        ),
                        AgentCard(
                            title="Data limitations",
                            items=[AgentCardItem(label=f"Limitation {index}", value=value) for index, value in enumerate(prediction.data_limitations, start=1)]
                            or [AgentCardItem(label="Limitation", value="No reliable current sources were found")],
                        ),
                        AgentCard(
                            title="Try a more specific request",
                            body="I can search better when the request includes a date, competition, or one real team currently scheduled to play.",
                            items=[
                                AgentCardItem(label="Option 1", value="Find live matches"),
                                AgentCardItem(label="Option 2", value="Predict today's best football match with current sources"),
                                AgentCardItem(label="Option 3", value=_specific_match_suggestion(parsed.query)),
                            ],
                        ),
                    ],
                    sources=prediction.sources,
                    actions=[
                        AgentAction(label="Find live matches", action="find_matches", message="Find live matches"),
                        AgentAction(label="Predict today's best match", message="Predict today's best football match with current external sources"),
                        AgentAction(label="Search this matchup again", message=_specific_match_suggestion(parsed.query)),
                    ],
                )
            locked = not self.access_policy.can_view_recommendation(access)
            match_items = []
            if prediction.match is not None:
                match_items = [
                    AgentCardItem(label="Match", value=f"{prediction.match.home_team} vs {prediction.match.away_team}"),
                    AgentCardItem(label="Competition", value=prediction.match.competition or "Not stated"),
                    AgentCardItem(label="Kickoff", value=prediction.match.kickoff_time or "Not stated"),
                ]
            cards = [
                AgentCard(title="Verified match" if match_items else "Match", items=match_items or [AgentCardItem(label="Status", value="No single match identified")]),
                AgentCard(
                    title="Confirmed facts",
                    items=[AgentCardItem(label=f"Fact {index}", value=fact) for index, fact in enumerate(prediction.confirmed_facts, start=1)],
                ),
                AgentCard(title="Analysis preview" if locked else "Analysis", body=prediction.analysis),
            ]
            if locked:
                cards.append(
                    AgentCard(
                        title="Recommendation locked",
                        body="Upgrade to Pro to see the recommendation, confidence, and risk notes.",
                        items=[AgentCardItem(label="Recommendation", value="Locked")],
                    )
                )
            else:
                cards.extend(
                    [
                        AgentCard(title="Recommendation", body=prediction.recommendation or "No recommendation returned."),
                        AgentCard(
                            title="Confidence and risk",
                            items=[
                                AgentCardItem(label="Confidence", value=prediction.confidence or "Not stated"),
                                AgentCardItem(label="Risk", value=prediction.risk or "Not stated"),
                            ],
                        ),
                    ]
                )
            if prediction.data_limitations:
                cards.append(
                    AgentCard(
                        title="Data limitations",
                        items=[AgentCardItem(label=f"Limitation {index}", value=value) for index, value in enumerate(prediction.data_limitations, start=1)],
                    )
                )
            response = StructuredAgentResponse(
                type="gpt_search_preview" if locked else "gpt_search_report",
                title="GPT search prediction preview" if locked else "GPT search prediction report",
                summary=prediction.analysis,
                access_tier=access.tier,
                free_messages_remaining=access.free_messages_remaining,
                locked=locked,
                cards=cards,
                actions=[AgentAction(label="Unlock professional report", href=PREMIUM_CHECKOUT_HREF)] if locked else [],
                sources=prediction.sources,
            )
            if user is not None and not locked and db is not None:
                report = AgentReport(
                    user_id=user.id,
                    conversation_id=conversation_id,
                    user_query=message,
                    title=response.title,
                    summary=response.summary,
                    content_markdown=response.to_markdown(),
                    sources=response.source_labels(),
                )
                db.add(report)
                db.commit()
                db.refresh(report)
                response.report_id = report.id
                response.actions.append(AgentAction(label="Open report", href=f"/report/{report.id}"))
            if user is not None and access.tier == "free":
                self.access_policy.record_successful_free_message(
                    db,
                    user_id=user.id,
                    conversation_id=conversation_id,
                    message=message,
                    intent=parsed.intent.value,
                    final_answer=response.summary,
                )
            return response

        if not self.access_policy.can_use_agent(access):
            return StructuredAgentResponse(
                type="usage_limit_reached",
                title="Free messages used today",
                summary="Your free Agent messages for today have been used. Upgrade to Pro for professional reports and unlimited Agent access.",
                access_tier=access.tier,
                free_messages_remaining=access.free_messages_remaining,
                locked=True,
                cards=[AgentCard(title="Usage", items=[AgentCardItem(label="Free messages remaining", value="0")])],
                actions=[AgentAction(label="Upgrade to Pro", href=PREMIUM_CHECKOUT_HREF)],
            )

        fixture_id = _fixture_id_from_query(parsed.query)
        if parsed.intent == AgentIntent.GENERATE_REPORT and fixture_id and self.gpt_prediction_service is not None:
            try:
                prediction = self.gpt_prediction_service.predict_fixture(fixture_id, db=db)
            except HTTPException as exc:
                detail = exc.detail if isinstance(exc.detail, dict) else {}
                error = detail.get("error", {}) if isinstance(detail, dict) else {}
                return StructuredAgentResponse(
                    type="match_context_unavailable",
                    title="Verified match context is unavailable",
                    summary="I could not generate a report because the real fixture context is incomplete or unavailable.",
                    access_tier=access.tier,
                    free_messages_remaining=access.free_messages_remaining,
                    cards=[AgentCard(title="Reason", items=[AgentCardItem(label="Status", value=error.get("code", "context_unavailable"))])],
                    actions=[AgentAction(label="Find another match", action="find_matches")],
                )
            locked = not self.access_policy.can_view_recommendation(access)
            summary = prediction.prediction_text
            cards = [
                AgentCard(
                    title="Verified fixture",
                    items=[
                        AgentCardItem(label="Fixture", value=prediction.fixture.external_id),
                        AgentCardItem(label="Match", value=f"{prediction.fixture.home_team.name} vs {prediction.fixture.away_team.name}"),
                        AgentCardItem(label="Competition", value=prediction.fixture.competition),
                    ],
                ),
                AgentCard(
                    title="Real statistics",
                    items=[AgentCardItem(label=stat.team_name, value=f"Shots {stat.total_shots}, possession {stat.possession_pct}%") for stat in prediction.statistics],
                ),
                AgentCard(
                    title="Analysis preview" if locked else "Professional recommendation",
                    body=summary if not locked else "Verified fixture and statistics are available. Upgrade to Pro for the professional recommendation.",
                    items=[AgentCardItem(label="Recommendation", value="Locked" if locked else "Unlocked")],
                ),
            ]
            response = StructuredAgentResponse(
                type="match_preview" if locked else "report_unlocked",
                title="Professional report preview" if locked else "Professional report",
                summary=summary if not locked else "Verified fixture context is available. The recommendation is locked for Free users.",
                access_tier=access.tier,
                free_messages_remaining=access.free_messages_remaining,
                locked=locked,
                cards=cards,
                actions=[AgentAction(label="Unlock professional report", href=PREMIUM_CHECKOUT_HREF)] if locked else [],
                sources=[AgentSource(title=source, tier=1 if source == "api-football" else 2) for source in prediction.sources],
            )
            if user is not None and not locked and db is not None:
                report = AgentReport(
                    user_id=user.id,
                    conversation_id=conversation_id,
                    user_query=message,
                    title=response.title,
                    summary=response.summary,
                    content_markdown=response.to_markdown(),
                    sources=response.source_labels(),
                )
                db.add(report)
                db.commit()
                db.refresh(report)
                response.report_id = report.id
                response.actions.append(AgentAction(label="Open report", href=f"/report/{report.id}"))
            if user is not None and access.tier == "free":
                self.access_policy.record_successful_free_message(
                    db,
                    user_id=user.id,
                    conversation_id=conversation_id,
                    message=message,
                    intent=parsed.intent.value,
                    final_answer=response.summary,
                )
            return response

        result = self.external_search.search(parsed.query)
        if not result.available:
            return StructuredAgentResponse(
                type="data_unavailable",
                title="Real-time data is unavailable",
                summary="I could not complete live external search right now. No quota should be charged for this failed search.",
                access_tier=access.tier,
                free_messages_remaining=access.free_messages_remaining,
                cards=[AgentCard(title="Reason", items=[AgentCardItem(label="Status", value=result.unavailable_reason or "unavailable")])],
                actions=[AgentAction(label="Try again", action="retry"), AgentAction(label="See plans", href=PREMIUM_CHECKOUT_HREF)],
            )

        locked = not self.access_policy.can_view_recommendation(access)
        cards = [
            AgentCard(
                title="Facts",
                items=[AgentCardItem(label=f"Fact {index}", value=fact) for index, fact in enumerate(result.facts, start=1)]
                or [AgentCardItem(label="Status", value="No separate facts returned")],
            ),
            AgentCard(
                title="Analysis preview" if locked else "Analysis",
                body=result.analysis,
                items=[],
            ),
        ]
        if locked:
            cards.append(
                AgentCard(
                    title="Recommendation locked",
                    body="Upgrade to Pro to see the recommendation, confidence, and risk notes.",
                    items=[AgentCardItem(label="Recommendation", value="Locked")],
                )
            )
        else:
            cards.extend(
                [
                    AgentCard(
                        title="Recommendation",
                        body=result.recommendation or "No recommendation returned.",
                        items=[],
                    ),
                    AgentCard(
                        title="Confidence and risk",
                        items=[
                            AgentCardItem(label="Confidence", value=result.confidence or "Not stated"),
                            AgentCardItem(label="Risk", value=result.risk or "Not stated"),
                        ],
                    ),
                ]
            )
        response = StructuredAgentResponse(
            type="match_preview" if locked else "report_unlocked",
            title="Professional report preview" if locked else "Professional report",
            summary=result.analysis,
            access_tier=access.tier,
            free_messages_remaining=access.free_messages_remaining,
            locked=locked,
            cards=cards,
            actions=[AgentAction(label="Unlock professional report", href=PREMIUM_CHECKOUT_HREF)] if locked else [],
            sources=result.sources,
        )
        if user is not None and not locked and db is not None:
            report = AgentReport(
                user_id=user.id,
                conversation_id=conversation_id,
                user_query=message,
                title=response.title,
                summary=response.summary,
                content_markdown=response.to_markdown(),
                sources=response.source_labels(),
            )
            db.add(report)
            db.commit()
            db.refresh(report)
            response.report_id = report.id
            response.actions.append(AgentAction(label="Open report", href=f"/report/{report.id}"))
        if user is not None and access.tier == "free":
            self.access_policy.record_successful_free_message(
                db,
                user_id=user.id,
                conversation_id=conversation_id,
                message=message,
                intent=parsed.intent.value,
                final_answer=response.summary,
            )
        return response


def _fixture_id_from_query(query: str) -> str | None:
    match = re.search(r"fixture[_\s-]?id\s*[=:]?\s*(\d+)", query, flags=re.IGNORECASE)
    if match:
        return match.group(1)
    return None


def _specific_match_suggestion(query: str) -> str:
    cleaned = re.sub(r"\s+", " ", query).strip()
    if not cleaned:
        return "Predict a real football match today with current external sources"
    return f"Find current fixture details and predict: {cleaned}"
