from pydantic import BaseModel


class ApiFootballAccountResponse(BaseModel):
    email: str | None = None


class ApiFootballSubscriptionResponse(BaseModel):
    plan: str | None = None
    active: bool | None = None
    end: str | None = None


class ApiFootballRequestsResponse(BaseModel):
    current: int | None = None
    limit_day: int | None = None


class DataSourceHealthResponse(BaseModel):
    name: str
    configured: bool
    available: bool
    base_url: str
    account: ApiFootballAccountResponse | None = None
    subscription: ApiFootballSubscriptionResponse | None = None
    requests: ApiFootballRequestsResponse | None = None
    error: str | None = None


class OperationsHealthResponse(BaseModel):
    data_sources: list[DataSourceHealthResponse]


class OperationsMetricResponse(BaseModel):
    label: str
    value: int


class OperationsReportResponse(BaseModel):
    id: int
    user_id: int
    title: str
    summary: str
    created_at: str | None = None


class OperationsReportDetailResponse(BaseModel):
    id: int
    user_id: int
    conversation_id: str
    user_query: str
    title: str
    summary: str
    content_markdown: str
    sources: list[str]
    created_at: str | None = None


class OperationsOverviewResponse(BaseModel):
    metrics: list[OperationsMetricResponse]
    recent_reports: list[OperationsReportResponse]


class OperationsUserResponse(BaseModel):
    id: int
    email: str
    role: str
    is_active: bool
    created_at: str | None = None


class OperationsUsersResponse(BaseModel):
    users: list[OperationsUserResponse]


class OperationsOrderResponse(BaseModel):
    id: int
    user_id: int
    product_type: str
    product_id: int
    status: str
    amount_cents: int
    created_at: str | None = None
    paid_at: str | None = None


class OperationsOrdersResponse(BaseModel):
    orders: list[OperationsOrderResponse]


class OperationsAgentRunResponse(BaseModel):
    id: int
    user_id: int | None = None
    conversation_id: str
    user_query: str
    intent: str | None = None
    tools_called: list = []
    final_answer: str | None = None
    created_at: str | None = None


class OperationsAgentRunsResponse(BaseModel):
    agent_runs: list[OperationsAgentRunResponse]


class OperationsReportsResponse(BaseModel):
    reports: list[OperationsReportResponse]
