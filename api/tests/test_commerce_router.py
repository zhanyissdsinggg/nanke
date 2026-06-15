from fastapi.testclient import TestClient

from app.main import app
from app.routers.commerce import get_commerce_service
from app.schemas.auth import PublicUser
from app.schemas.commerce import (
    OrderResponse,
    PredictionPackageResponse,
    PredictionReportResponse,
    SubscriptionPlanResponse,
)
from app.security import get_current_user, require_admin, require_staff


class FakeCommerceService:
    def list_published_packages(self):
        return [
            PredictionPackageResponse(
                id=1,
                slug="daily-2026-06-11",
                title="6月11日预测包",
                summary="揭幕日重点场次",
                price_cents=9900,
                is_published=True,
                reports=[],
            )
        ]

    def get_published_package(self, package_id: int):
        assert package_id == 1
        return PredictionPackageResponse(
            id=1,
            slug="daily-2026-06-11",
            title="6月11日预测包",
            summary="揭幕日重点场次",
            price_cents=9900,
            is_published=True,
            reports=[
                PredictionReportResponse(
                    id=10,
                    package_id=1,
                    match_id="arg-fra-2026",
                    title="阿根廷 vs 法国",
                    content_markdown="深度内容",
                    prediction_summary="主队略优",
                    is_published=True,
                )
            ],
        )

    def get_entitled_package(self, package_id: int, user_id: int):
        assert package_id == 1
        assert user_id == 1
        return PredictionPackageResponse(
            id=1,
            slug="daily-2026-06-11",
            title="6月11日预测包",
            summary="揭幕日重点场次",
            price_cents=9900,
            is_published=True,
            reports=[
                PredictionReportResponse(
                    id=10,
                    package_id=1,
                    match_id="arg-fra-2026",
                    title="阿根廷 vs 法国",
                    content_markdown="深度内容",
                    prediction_summary="主队略优",
                    is_published=True,
                )
            ],
        )

    def create_prediction_package(self, payload):
        return PredictionPackageResponse(id=2, reports=[], **payload.model_dump())

    def update_prediction_package(self, package_id, patch):
        assert package_id == 2
        return PredictionPackageResponse(
            id=2,
            slug="daily-edit",
            title=patch["title"],
            summary="已编辑",
            price_cents=12000,
            is_published=True,
            reports=[],
        )

    def create_report(self, payload):
        return PredictionReportResponse(id=3, **payload.model_dump())

    def update_report(self, report_id, patch):
        assert report_id == 3
        return PredictionReportResponse(
            id=3,
            package_id=2,
            match_id="arg-fra-2026",
            title=patch["title"],
            content_markdown="终版",
            prediction_summary="主队略优",
            is_published=True,
        )

    def list_published_subscription_plans(self):
        return [
            SubscriptionPlanResponse(
                id=7,
                slug="pro-monthly",
                title="Pro",
                summary="Professional reports",
                price_cents=1900,
                is_published=True,
                package_ids=[],
            )
        ]

    def create_order(self, user_id, product_type, product_id):
        assert user_id == 1
        return OrderResponse(
            id=5,
            user_id=1,
            product_type=product_type,
            product_id=product_id,
            status="pending",
            amount_cents=9900,
        )

    def mark_order_paid(self, order_id):
        assert order_id == 5
        return OrderResponse(
            id=5,
            user_id=1,
            product_type="prediction_package",
            product_id=1,
            status="paid",
            amount_cents=9900,
        )

    def mark_user_order_paid(self, order_id, user_id):
        assert order_id == 5
        assert user_id == 1
        return OrderResponse(
            id=5,
            user_id=1,
            product_type="subscription_plan",
            product_id=7,
            status="paid",
            amount_cents=1900,
        )

    def create_subscription_plan(self, payload):
        return SubscriptionPlanResponse(id=7, **payload.model_dump())


def override_user():
    return PublicUser(id=1, email="fan@example.com", role="user", is_active=True)


def override_admin():
    return PublicUser(id=2, email="admin@example.com", role="admin", is_active=True)


def test_public_package_detail_does_not_expose_report_body():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    client = TestClient(app)

    listing = client.get("/api/prediction-packages")
    detail = client.get("/api/prediction-packages/1")

    app.dependency_overrides.clear()
    assert listing.status_code == 200
    assert listing.json()["packages"][0]["title"] == "6月11日预测包"
    assert detail.status_code == 200
    assert detail.json()["reports"][0]["content_markdown"] == ""
    assert detail.json()["reports"][0]["prediction_summary"] == "主队略优"


def test_public_subscription_plans_returns_published_plans():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    client = TestClient(app)

    response = client.get("/api/subscription-plans")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["plans"][0]["slug"] == "pro-monthly"


def test_member_package_detail_requires_login():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    client = TestClient(app)

    response = client.get("/api/me/prediction-packages/1")

    app.dependency_overrides.clear()
    assert response.status_code == 401


def test_member_package_detail_returns_unlocked_report_body():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    response = client.get("/api/me/prediction-packages/1")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["reports"][0]["content_markdown"] == "深度内容"


def test_user_cannot_simulate_paid_own_order():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    response = client.patch("/api/me/orders/5/simulate-paid")

    app.dependency_overrides.clear()
    assert response.status_code == 404


def test_admin_can_create_package_and_report():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    app.dependency_overrides[require_staff] = override_admin
    client = TestClient(app)

    package_response = client.post(
        "/api/admin/prediction-packages",
        json={
            "slug": "daily-edit",
            "title": "编辑包",
            "summary": "后台创建",
            "price_cents": 12000,
            "is_published": True,
        },
    )
    report_response = client.post(
        "/api/admin/prediction-reports",
        json={
            "package_id": 2,
            "match_id": "arg-fra-2026",
            "title": "阿根廷 vs 法国",
            "content_markdown": "初版",
            "prediction_summary": "主队略优",
            "is_published": False,
        },
    )

    app.dependency_overrides.clear()
    assert package_response.status_code == 201
    assert report_response.status_code == 201


def test_user_can_create_pending_order_for_single_package():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    response = client.post(
        "/api/orders",
        json={"product_type": "prediction_package", "product_id": 1},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 201
    assert response.json()["status"] == "pending"
    assert response.json()["amount_cents"] == 9900


def test_admin_can_mark_order_paid_to_unlock_access():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    app.dependency_overrides[require_admin] = override_admin
    client = TestClient(app)

    response = client.patch("/api/admin/orders/5/paid")

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.json()["status"] == "paid"


def test_admin_can_create_published_plan_with_package_ids():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCommerceService()
    app.dependency_overrides[require_staff] = override_admin
    client = TestClient(app)

    response = client.post(
        "/api/admin/subscription-plans",
        json={
            "slug": "knockout",
            "title": "淘汰赛套餐",
            "summary": "淘汰赛全包",
            "price_cents": 39900,
            "is_published": True,
            "package_ids": [1, 2, 3],
        },
    )

    app.dependency_overrides.clear()
    assert response.status_code == 201
    assert response.json()["package_ids"] == [1, 2, 3]
