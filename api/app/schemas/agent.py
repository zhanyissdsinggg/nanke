from pydantic import BaseModel, Field


class AgentChatRequest(BaseModel):
    conversation_id: str
    message: str


class AgentActionResponse(BaseModel):
    label: str
    href: str | None = None
    action: str | None = None
    message: str | None = None
    fixture_id: str | None = None


class AgentCardItemResponse(BaseModel):
    label: str
    value: str


class AgentCardResponse(BaseModel):
    title: str
    body: str | None = None
    items: list[AgentCardItemResponse] = Field(default_factory=list)
    actions: list[AgentActionResponse] = Field(default_factory=list)


class AgentChatResponse(BaseModel):
    answer_markdown: str
    answer_type: str
    sources: list[str]
    title: str | None = None
    summary: str | None = None
    free_messages_remaining: int | None = None
    report_id: int | None = None
    locked: bool = False
    access_tier: str = "free"
    cards: list[AgentCardResponse] = Field(default_factory=list)
    actions: list[AgentActionResponse] = Field(default_factory=list)


class AgentReportResponse(BaseModel):
    id: int
    user_id: int
    conversation_id: str
    user_query: str
    title: str
    summary: str
    content_markdown: str
    sources: list[str]


class AgentReportListResponse(BaseModel):
    reports: list[AgentReportResponse]
