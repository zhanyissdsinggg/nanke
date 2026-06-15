from pydantic import BaseModel, Field


class AgentAction(BaseModel):
    label: str
    href: str | None = None
    action: str | None = None
    message: str | None = None
    fixture_id: str | None = None


class AgentSource(BaseModel):
    title: str
    url: str | None = None
    tier: int = Field(ge=1, le=3)
    checked_at: str | None = None


class AgentCardItem(BaseModel):
    label: str
    value: str


class AgentCard(BaseModel):
    title: str
    items: list[AgentCardItem] = []
    body: str | None = None
    actions: list[AgentAction] = []


class StructuredAgentResponse(BaseModel):
    type: str
    title: str
    summary: str
    access_tier: str = "free"
    free_messages_remaining: int | None = None
    report_id: int | None = None
    locked: bool = False
    cards: list[AgentCard] = []
    actions: list[AgentAction] = []
    sources: list[AgentSource] = []

    def to_markdown(self) -> str:
        lines = [f"## {self.title}", "", self.summary]
        for card in self.cards:
            lines.extend(["", f"### {card.title}"])
            if card.body:
                lines.append(card.body)
            for item in card.items:
                lines.append(f"- {item.label}: {item.value}")
        if self.locked:
            lines.extend(["", "Full recommendation requires Pro access."])
        return "\n".join(lines).strip()

    def source_labels(self) -> list[str]:
        return [source.title for source in self.sources]
