from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.config import settings
from app.connectors.api_football_client import ApiFootballClient
from app.db.database import get_db
from app.db.models import AgentReport, AgentRun, Order, OrderStatus, User
from app.schemas.operations import (
    ApiFootballAccountResponse,
    ApiFootballRequestsResponse,
    ApiFootballSubscriptionResponse,
    DataSourceHealthResponse,
    OperationsAgentRunResponse,
    OperationsAgentRunsResponse,
    OperationsHealthResponse,
    OperationsMetricResponse,
    OperationsOrderResponse,
    OperationsOrdersResponse,
    OperationsOverviewResponse,
    OperationsReportDetailResponse,
    OperationsReportResponse,
    OperationsReportsResponse,
    OperationsUserResponse,
    OperationsUsersResponse,
)
from app.security import require_staff

router = APIRouter(prefix="/api/admin/operations", tags=["admin-operations"])


@router.get("/health", response_model=OperationsHealthResponse)
def operations_health(_staff: User = Depends(require_staff)) -> OperationsHealthResponse:
    return OperationsHealthResponse(
        data_sources=[
            _api_football_health(),
            DataSourceHealthResponse(
                name="openai-compatible-gpt",
                configured=bool(settings.openai_api_key),
                available=bool(settings.openai_api_key),
                base_url=settings.openai_base_url,
                subscription=ApiFootballSubscriptionResponse(plan=settings.openai_model, active=bool(settings.openai_api_key)),
                error=None if settings.openai_api_key else "OPENAI_API_KEY is not configured",
            ),
            DataSourceHealthResponse(
                name="tavily-search",
                configured=bool(settings.tavily_api_key),
                available=bool(settings.tavily_api_key),
                base_url=settings.tavily_base_url,
                error=None if settings.tavily_api_key else "TAVILY_API_KEY is not configured",
            ),
        ]
    )


@router.get("/overview", response_model=OperationsOverviewResponse)
def operations_overview(
    _staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> OperationsOverviewResponse:
    paid_orders = db.query(Order).filter(Order.status == OrderStatus.PAID).count()
    pending_orders = db.query(Order).filter(Order.status == OrderStatus.PENDING).count()
    reports = db.query(AgentReport).order_by(AgentReport.created_at.desc(), AgentReport.id.desc()).limit(5).all()
    return OperationsOverviewResponse(
        metrics=[
            OperationsMetricResponse(label="Users", value=db.query(User).count()),
            OperationsMetricResponse(label="Paid orders", value=paid_orders),
            OperationsMetricResponse(label="Pending orders", value=pending_orders),
            OperationsMetricResponse(label="Agent runs", value=db.query(AgentRun).count()),
            OperationsMetricResponse(label="Professional reports", value=db.query(AgentReport).count()),
        ],
        recent_reports=[_report_response(report) for report in reports],
    )


@router.get("/users", response_model=OperationsUsersResponse)
def operations_users(
    _staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> OperationsUsersResponse:
    users = db.query(User).order_by(User.created_at.desc(), User.id.desc()).limit(50).all()
    return OperationsUsersResponse(
        users=[
            OperationsUserResponse(
                id=user.id,
                email=user.email,
                role=_enum_value(user.role),
                is_active=user.is_active,
                created_at=user.created_at.isoformat() if user.created_at else None,
            )
            for user in users
        ]
    )


@router.get("/orders", response_model=OperationsOrdersResponse)
def operations_orders(
    _staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> OperationsOrdersResponse:
    orders = db.query(Order).order_by(Order.created_at.desc(), Order.id.desc()).limit(50).all()
    return OperationsOrdersResponse(
        orders=[
            OperationsOrderResponse(
                id=order.id,
                user_id=order.user_id,
                product_type=_enum_value(order.product_type),
                product_id=order.product_id,
                status=_enum_value(order.status),
                amount_cents=order.amount_cents,
                created_at=order.created_at.isoformat() if order.created_at else None,
                paid_at=order.paid_at.isoformat() if order.paid_at else None,
            )
            for order in orders
        ]
    )


@router.get("/reports", response_model=OperationsReportsResponse)
def operations_reports(
    _staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> OperationsReportsResponse:
    reports = db.query(AgentReport).order_by(AgentReport.created_at.desc(), AgentReport.id.desc()).limit(50).all()
    return OperationsReportsResponse(reports=[_report_response(report) for report in reports])


@router.get("/reports/{report_id}", response_model=OperationsReportDetailResponse)
def operations_report_detail(
    report_id: int,
    _staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> OperationsReportDetailResponse:
    report = db.get(AgentReport, report_id)
    if report is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"error": {"code": "report_not_found", "message": "Report not found"}})
    return _report_detail_response(report)


@router.get("/agent-runs", response_model=OperationsAgentRunsResponse)
def operations_agent_runs(
    intent: str | None = Query(default=None),
    search: str | None = Query(default=None),
    _staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> OperationsAgentRunsResponse:
    query = db.query(AgentRun)
    if intent:
        query = query.filter(AgentRun.intent == intent)
    if search:
        like = f"%{search}%"
        query = query.filter(or_(AgentRun.user_query.ilike(like), AgentRun.final_answer.ilike(like), AgentRun.conversation_id.ilike(like)))
    runs = query.order_by(AgentRun.created_at.desc(), AgentRun.id.desc()).limit(50).all()
    return OperationsAgentRunsResponse(agent_runs=[_agent_run_response(run) for run in runs])


@router.get("/agent-runs/{run_id}", response_model=OperationsAgentRunResponse)
def operations_agent_run_detail(
    run_id: int,
    _staff: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> OperationsAgentRunResponse:
    run = db.get(AgentRun, run_id)
    if run is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"error": {"code": "agent_run_not_found", "message": "Agent run not found"}})
    return _agent_run_response(run)


def _api_football_health() -> DataSourceHealthResponse:
    client = ApiFootballClient(settings.api_football_base_url, settings.api_football_key)
    configured = bool(settings.api_football_key)
    try:
        status_payload = client.get_status()
    except Exception as exc:
        return DataSourceHealthResponse(
            name="api-football",
            configured=configured,
            available=False,
            base_url=settings.api_football_base_url,
            error=str(exc)[:240],
        )

    account = status_payload.get("account", {}) if isinstance(status_payload, dict) else {}
    subscription = status_payload.get("subscription", {}) if isinstance(status_payload, dict) else {}
    requests = status_payload.get("requests", {}) if isinstance(status_payload, dict) else {}
    return DataSourceHealthResponse(
        name="api-football",
        configured=configured,
        available=configured,
        base_url=settings.api_football_base_url,
        account=ApiFootballAccountResponse(email=account.get("email")),
        subscription=ApiFootballSubscriptionResponse(
            plan=subscription.get("plan"),
            active=subscription.get("active"),
            end=subscription.get("end"),
        ),
        requests=ApiFootballRequestsResponse(
            current=requests.get("current"),
            limit_day=requests.get("limit_day"),
        ),
    )


def _agent_run_response(run: AgentRun) -> OperationsAgentRunResponse:
    return OperationsAgentRunResponse(
        id=run.id,
        user_id=run.user_id,
        conversation_id=run.conversation_id,
        user_query=run.user_query,
        intent=run.intent,
        tools_called=run.tools_called,
        final_answer=run.final_answer,
        created_at=run.created_at.isoformat() if run.created_at else None,
    )


def _report_response(report: AgentReport) -> OperationsReportResponse:
    return OperationsReportResponse(
        id=report.id,
        user_id=report.user_id,
        title=report.title,
        summary=report.summary,
        created_at=report.created_at.isoformat() if report.created_at else None,
    )


def _report_detail_response(report: AgentReport) -> OperationsReportDetailResponse:
    return OperationsReportDetailResponse(
        id=report.id,
        user_id=report.user_id,
        conversation_id=report.conversation_id,
        user_query=report.user_query,
        title=report.title,
        summary=report.summary,
        content_markdown=report.content_markdown,
        sources=report.sources,
        created_at=report.created_at.isoformat() if report.created_at else None,
    )


def _enum_value(value) -> str:
    return value.value if hasattr(value, "value") else str(value)
