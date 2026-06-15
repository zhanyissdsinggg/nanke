from fastapi.testclient import TestClient

from app.main import app
from app.routers.admin_users import get_admin_user_service
from app.security import require_admin, require_staff
from app.schemas.auth import PublicUser


class FakeAdminUserService:
    def list_users(self):
        return [
            PublicUser(id=1, email="fan@example.com", role="user", is_active=True),
            PublicUser(id=2, email="ops@example.com", role="operator", is_active=True),
        ]

    def set_user_active(self, user_id: int, is_active: bool):
        assert user_id == 1
        assert is_active is False
        return PublicUser(id=1, email="fan@example.com", role="user", is_active=False)


def test_admin_or_operator_can_list_users():
    app.dependency_overrides[get_admin_user_service] = lambda: FakeAdminUserService()
    app.dependency_overrides[require_staff] = lambda: PublicUser(
        id=2, email="ops@example.com", role="operator", is_active=True
    )
    client = TestClient(app)

    response = client.get("/api/admin/users")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["users"][0]["email"] == "fan@example.com"
    assert response.json()["users"][1]["role"] == "operator"


def test_only_admin_can_disable_user():
    app.dependency_overrides[get_admin_user_service] = lambda: FakeAdminUserService()
    app.dependency_overrides[require_admin] = lambda: PublicUser(
        id=3, email="admin@example.com", role="admin", is_active=True
    )
    client = TestClient(app)

    response = client.patch("/api/admin/users/1/status", json={"is_active": False})

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["is_active"] is False


def test_admin_users_requires_login():
    client = TestClient(app)

    response = client.get("/api/admin/users")

    assert response.status_code == 401
    assert response.json() == {
        "error": {
            "code": "not_authenticated",
            "message": "Login required",
        }
    }


def test_operator_cannot_disable_user():
    app.dependency_overrides[require_admin] = lambda: (_ for _ in ()).throw(
        PermissionError("admin role required")
    )
    client = TestClient(app, raise_server_exceptions=False)

    response = client.patch("/api/admin/users/1/status", json={"is_active": False})

    app.dependency_overrides.clear()
    assert response.status_code == 403
    assert response.json() == {
        "error": {
            "code": "permission_denied",
            "message": "Permission denied",
        }
    }
