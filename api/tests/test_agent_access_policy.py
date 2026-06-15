from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.agent.access_policy import AgentAccessPolicy
from app.db.database import Base
from app.db.models import Order, OrderStatus, ProductType, User


def test_free_user_quota_counts_successful_agent_runs():
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(email="fan@example.com", password_hash="hash")
    session.add(user)
    session.commit()

    policy = AgentAccessPolicy(free_daily_messages=1)
    access = policy.access_for_user(session, user)

    assert access.tier == "free"
    assert access.free_messages_remaining == 1
    assert policy.can_use_agent(access)

    policy.record_successful_free_message(
        session,
        user_id=user.id,
        conversation_id="conv-1",
        message="Find a prediction-ready match",
        intent="find_matches",
        final_answer="Preview",
    )

    access = policy.access_for_user(session, user)
    assert access.free_messages_remaining == 0
    assert not policy.can_use_agent(access)


def test_paid_subscription_unlocks_pro_access():
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(email="pro@example.com", password_hash="hash")
    session.add(user)
    session.commit()
    session.add(
        Order(
            user_id=user.id,
            product_type=ProductType.SUBSCRIPTION_PLAN,
            product_id=1,
            status=OrderStatus.PAID,
            amount_cents=1900,
        )
    )
    session.commit()

    access = AgentAccessPolicy(free_daily_messages=0).access_for_user(session, user)

    assert access.tier == "pro"
    assert access.free_messages_remaining is None
    assert access.is_pro
