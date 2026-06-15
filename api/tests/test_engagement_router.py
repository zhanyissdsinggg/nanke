from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.database import Base, get_db
from app.db.models import User, UserRole
from app.main import app
from app.security import get_current_user


def _test_db():
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(email="fan@example.com", password_hash="hash", role=UserRole.USER, is_active=True)
    session.add(user)
    session.commit()
    session.refresh(user)
    return session, user


def _override_db(session):
    def override():
        yield session

    return override


def test_user_can_add_and_list_watchlist_item():
    session, user = _test_db()
    app.dependency_overrides[get_db] = _override_db(session)
    app.dependency_overrides[get_current_user] = lambda: user
    client = TestClient(app)

    create_response = client.post(
        "/api/me/watchlist",
        json={"match_id": "arg-mex", "match_label": "Argentina vs Mexico"},
    )
    list_response = client.get("/api/me/watchlist")

    app.dependency_overrides.clear()
    assert create_response.status_code == 201
    assert create_response.json()["match_id"] == "arg-mex"
    assert list_response.status_code == 200
    assert list_response.json()["items"][0]["match_label"] == "Argentina vs Mexico"


def test_user_can_delete_watchlist_item():
    session, user = _test_db()
    app.dependency_overrides[get_db] = _override_db(session)
    app.dependency_overrides[get_current_user] = lambda: user
    client = TestClient(app)

    client.post("/api/me/watchlist", json={"match_id": "arg-mex", "match_label": "Argentina vs Mexico"})
    delete_response = client.delete("/api/me/watchlist/arg-mex")
    list_response = client.get("/api/me/watchlist")

    app.dependency_overrides.clear()
    assert delete_response.status_code == 204
    assert list_response.json()["items"] == []


def test_newsletter_subscribe_is_public_and_idempotent():
    session, _user = _test_db()
    app.dependency_overrides[get_db] = _override_db(session)
    client = TestClient(app)

    first = client.post("/api/newsletter", json={"email": "fan@example.com", "source": "footer"})
    second = client.post("/api/newsletter", json={"email": "fan@example.com", "source": "footer"})

    app.dependency_overrides.clear()
    assert first.status_code == 201
    assert second.status_code == 200
    assert second.json()["email"] == "fan@example.com"
