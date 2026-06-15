from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth.service import AuthService
from app.db.database import Base
from app.main import app
from app.routers.auth import get_auth_service
from app.schemas.auth import AuthTokenResponse, PublicUser


class FakeAuthService:
    def register(self, payload):
        assert payload.email == "fan@example.com"
        assert payload.password == "strongpass123"
        return PublicUser(id=1, email="fan@example.com", role="user", is_active=True)

    def login(self, payload):
        assert payload.email == "fan@example.com"
        return AuthTokenResponse(
            access_token="user-token",
            token_type="bearer",
            user=PublicUser(id=1, email="fan@example.com", role="user", is_active=True),
        )

    def admin_login(self, payload):
        assert payload.email == "ops@example.com"
        return AuthTokenResponse(
            access_token="operator-token",
            token_type="bearer",
            user=PublicUser(id=2, email="ops@example.com", role="operator", is_active=True),
        )

    def is_login_locked(self, email: str) -> bool:
        return False


class LockedAuthService(FakeAuthService):
    def login(self, payload):
        return None

    def is_login_locked(self, email: str) -> bool:
        assert email == "fan@example.com"
        return True


class LockedAdminAuthService(FakeAuthService):
    def admin_login(self, payload):
        return None

    def is_login_locked(self, email: str) -> bool:
        assert email == "ops@example.com"
        return True


def test_user_can_register_with_email_and_password():
    app.dependency_overrides[get_auth_service] = lambda: FakeAuthService()
    client = TestClient(app)

    response = client.post(
        "/api/auth/register",
        json={"email": "fan@example.com", "password": "strongpass123"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 201
    assert response.json() == {
        "id": 1,
        "email": "fan@example.com",
        "role": "user",
        "is_active": True,
    }


def test_user_can_login_with_email_and_password():
    app.dependency_overrides[get_auth_service] = lambda: FakeAuthService()
    client = TestClient(app)

    response = client.post(
        "/api/auth/login",
        json={"email": "fan@example.com", "password": "strongpass123"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["access_token"] == "user-token"
    assert response.json()["token_type"] == "bearer"
    assert response.json()["user"]["role"] == "user"


def test_admin_login_accepts_operator_or_admin_accounts():
    app.dependency_overrides[get_auth_service] = lambda: FakeAuthService()
    client = TestClient(app)

    response = client.post(
        "/api/admin/auth/login",
        json={"email": "ops@example.com", "password": "strongpass123"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["access_token"] == "operator-token"
    assert response.json()["user"]["role"] == "operator"


def test_register_validates_email_and_password_shape():
    client = TestClient(app)

    response = client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "password": "short"},
    )

    assert response.status_code == 422


def test_user_login_is_rate_limited():
    app.dependency_overrides[get_auth_service] = lambda: FakeAuthService()
    client = TestClient(app)

    responses = [
        client.post(
            "/api/auth/login",
            json={"email": "fan@example.com", "password": "strongpass123"},
        )
        for _ in range(11)
    ]

    app.dependency_overrides.clear()
    assert responses[-1].status_code == 429
    assert responses[-1].json()["error"]["code"] == "rate_limit_exceeded"


def test_user_login_returns_locked_error_after_failed_login_threshold():
    app.dependency_overrides[get_auth_service] = lambda: LockedAuthService()
    client = TestClient(app)

    response = client.post(
        "/api/auth/login",
        json={"email": "fan@example.com", "password": "strongpass123"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 423
    assert response.json()["error"]["code"] == "account_temporarily_locked"


def test_admin_login_returns_locked_error_after_failed_login_threshold():
    app.dependency_overrides[get_auth_service] = lambda: LockedAdminAuthService()
    client = TestClient(app)

    response = client.post(
        "/api/admin/auth/login",
        json={"email": "ops@example.com", "password": "strongpass123"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 423
    assert response.json()["error"]["code"] == "account_temporarily_locked"


def test_password_reset_request_returns_generic_accepted_response():
    client = TestClient(app)

    response = client.post("/api/auth/password-reset/request", json={"email": "fan@example.com"})

    assert response.status_code == 202
    assert response.json() == {
        "status": "accepted",
        "message": "If this email is registered, password reset instructions will be sent.",
    }


def test_oauth_start_returns_provider_handoff_contract():
    client = TestClient(app)

    response = client.post("/api/auth/oauth/google/start", json={"next": "/ai-predictions"})

    assert response.status_code == 200
    body = response.json()
    assert body["provider"] == "google"
    assert body["status"] in {"configured", "not_configured"}
    assert body["next"] == "/ai-predictions"
    assert "message" in body


def test_user_login_locks_after_repeated_real_failed_attempts(monkeypatch):
    from app.rate_limit import _test_counter

    app.dependency_overrides.clear()
    monkeypatch.setattr("app.auth.service.settings.auth_token_secret", "test-secret")
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    app.dependency_overrides[get_auth_service] = lambda: AuthService(session, redis_client=_test_counter)
    client = TestClient(app)
    email = "lock-real@example.com"

    register_response = client.post(
        "/api/auth/register",
        json={"email": email, "password": "strongpass123"},
    )
    assert register_response.status_code == 201

    for _ in range(4):
        response = client.post(
            "/api/auth/login",
            json={"email": email, "password": "wrongpass123"},
        )
        assert response.status_code == 401

    response = client.post(
        "/api/auth/login",
        json={"email": email, "password": "wrongpass123"},
    )
    assert response.status_code == 423

    response = client.post(
        "/api/auth/login",
        json={"email": email, "password": "strongpass123"},
    )

    assert response.status_code == 423
    assert response.json()["error"]["code"] == "account_temporarily_locked"
    assert _test_counter.expirations[f"auth:failed-login:{email}"] == 900

    app.dependency_overrides.clear()
