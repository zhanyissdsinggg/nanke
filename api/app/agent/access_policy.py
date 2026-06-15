from dataclasses import dataclass
from datetime import UTC, datetime, time

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import AgentRun, Order, OrderStatus, ProductType, User, UserRole

FREE_DAILY_AGENT_MESSAGES = 5


@dataclass(frozen=True)
class AgentAccess:
    tier: str
    free_messages_remaining: int | None = None

    @property
    def is_pro(self) -> bool:
        return self.tier in {"pro", "premium", "admin", "operator"}


class AgentAccessPolicy:
    def __init__(self, free_daily_messages: int = FREE_DAILY_AGENT_MESSAGES) -> None:
        self.free_daily_messages = free_daily_messages

    def access_for_user(self, db: Session, user: User | None) -> AgentAccess:
        if user is None:
            return AgentAccess(tier="guest", free_messages_remaining=0)
        if user.role == UserRole.ADMIN:
            return AgentAccess(tier="admin", free_messages_remaining=None)
        if user.role == UserRole.OPERATOR:
            return AgentAccess(tier="operator", free_messages_remaining=None)
        if self._has_paid_subscription(db, user.id):
            return AgentAccess(tier="pro", free_messages_remaining=None)
        used = self.count_free_messages_used_today(db, user.id)
        return AgentAccess(tier="free", free_messages_remaining=max(self.free_daily_messages - used, 0))

    def can_use_agent(self, access: AgentAccess) -> bool:
        return access.is_pro or bool(access.free_messages_remaining and access.free_messages_remaining > 0)

    def can_view_recommendation(self, access: AgentAccess) -> bool:
        return access.is_pro

    def count_free_messages_used_today(self, db: Session, user_id: int) -> int:
        today = datetime.combine(datetime.now(UTC).date(), time.min, tzinfo=UTC)
        return db.scalar(
            select(func.count(AgentRun.id)).where(
                AgentRun.user_id == user_id,
                AgentRun.created_at >= today,
            )
        ) or 0

    def record_successful_free_message(
        self,
        db: Session,
        *,
        user_id: int,
        conversation_id: str,
        message: str,
        intent: str,
        final_answer: str,
    ) -> None:
        db.add(
            AgentRun(
                user_id=user_id,
                conversation_id=conversation_id,
                user_query=message,
                intent=intent,
                tools_called=["external_search"],
                final_answer=final_answer,
            )
        )
        db.commit()

    def _has_paid_subscription(self, db: Session, user_id: int) -> bool:
        return bool(
            db.scalar(
                select(Order.id).where(
                    Order.user_id == user_id,
                    Order.product_type == ProductType.SUBSCRIPTION_PLAN,
                    Order.status == OrderStatus.PAID,
                )
            )
        )
