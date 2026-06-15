from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.auth.service import AuthService
from app.db.database import Base
from app.db.models import User, UserRole


class FakeRedis:
    def __init__(self):
        self.values: dict[str, int] = {}
        self.ttls: dict[str, int] = {}
        self.deleted: list[str] = []

    def get(self, key: str):
        return self.values.get(key)

    def incr(self, key: str):
        self.values[key] = self.values.get(key, 0) + 1
        return self.values[key]

    def expire(self, key: str, seconds: int):
        self.ttls[key] = seconds

    def delete(self, key: str):
        self.deleted.append(key)
        self.values.pop(key, None)


def build_service(redis_client=None):
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    return AuthService(session, redis_client=redis_client), session


def test_auth_service_registers_user_with_hashed_password():
    service, session = build_service()

    user = service.register_email_user("fan@example.com", "strongpass123")

    db_user = session.query(User).filter_by(email="fan@example.com").one()
    assert user.email == "fan@example.com"
    assert user.role == UserRole.USER
    assert db_user.password_hash != "strongpass123"


def test_disabled_user_cannot_login():
    service, session = build_service()
    user = service.register_email_user("fan@example.com", "strongpass123")
    user.is_active = False
    session.commit()

    token = service.authenticate_email_user("fan@example.com", "strongpass123")

    assert token is None


def test_admin_login_rejects_plain_user_role():
    service, _session = build_service()
    service.register_email_user("fan@example.com", "strongpass123")

    token = service.authenticate_admin_user("fan@example.com", "strongpass123")

    assert token is None


def test_auth_service_locks_email_after_repeated_failed_logins():
    redis = FakeRedis()
    service, _session = build_service(redis_client=redis)
    service.register_email_user("fan@example.com", "strongpass123")

    for _ in range(5):
        token = service.authenticate_email_user("fan@example.com", "wrongpass123")
        assert token is None

    assert service.is_login_locked("fan@example.com") is True
    assert service.authenticate_email_user("fan@example.com", "strongpass123") is None
    assert redis.ttls["auth:failed-login:fan@example.com"] == 900


def test_auth_service_clears_failed_login_count_after_success():
    redis = FakeRedis()
    service, _session = build_service(redis_client=redis)
    service.register_email_user("fan@example.com", "strongpass123")

    assert service.authenticate_email_user("fan@example.com", "wrongpass123") is None
    token = service.authenticate_email_user("fan@example.com", "strongpass123")

    assert token is not None
    assert redis.deleted == ["auth:failed-login:fan@example.com"]
