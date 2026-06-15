from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.routers.commerce import get_commerce_service, get_payment_provider
from app.schemas.auth import PublicUser
from app.schemas.commerce import OrderResponse
from app.security import get_current_user


class FakeCheckoutCommerceService:
    def __init__(self):
        self.paid_order_ids = []

    def create_order(self, user_id, product_type, product_id):
        assert user_id == 1
        return OrderResponse(
            id=42,
            user_id=1,
            product_type=product_type,
            product_id=product_id,
            status="pending",
            amount_cents=1900,
        )

    def create_premium_predictions_order(self, user_id):
        assert user_id == 1
        return OrderResponse(
            id=43,
            user_id=1,
            product_type="subscription_plan",
            product_id=8,
            status="pending",
            amount_cents=1900,
        )

    def mark_order_paid(self, order_id):
        self.paid_order_ids.append(order_id)
        return OrderResponse(
            id=order_id,
            user_id=1,
            product_type="subscription_plan",
            product_id=8,
            status="paid",
            amount_cents=1900,
        )


class FakePaymentProvider:
    provider_name = "fastpay"

    def create_checkout_session(self, order, *, request):
        assert order.id in {42, 43}
        return {
            "provider": "fastpay",
            "checkout_url": f"https://pay.example/checkout/{order.id}",
            "success_url": f"/checkout?order_id={order.id}&status=success",
        }

    def verify_notification(self, params):
        return params.get("sign") == "valid"


def override_user():
    return PublicUser(id=1, email="fan@example.com", role="user", is_active=True)


def test_create_checkout_session_reuses_order_flow_and_returns_provider_redirect_urls():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCheckoutCommerceService()
    app.dependency_overrides[get_payment_provider] = lambda: FakePaymentProvider()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    response = client.post(
        "/api/checkout/session",
        json={"product_type": "subscription_plan", "product_id": 7},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 201
    body = response.json()
    assert body["provider"] == "fastpay"
    assert body["order"]["id"] == 42
    assert body["checkout_url"] == "https://pay.example/checkout/42"
    assert body["success_url"] == "/checkout?order_id=42&status=success"


def test_create_checkout_session_can_start_premium_predictions_without_fixed_plan_id():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCheckoutCommerceService()
    app.dependency_overrides[get_payment_provider] = lambda: FakePaymentProvider()
    app.dependency_overrides[get_current_user] = override_user
    client = TestClient(app)

    response = client.post(
        "/api/checkout/session",
        json={"product_type": "subscription_plan"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 201
    body = response.json()
    assert body["provider"] == "fastpay"
    assert body["order"]["id"] == 43
    assert body["order"]["product_id"] == 8
    assert body["checkout_url"] == "https://pay.example/checkout/43"


def test_create_checkout_session_rejects_internal_payment_provider_in_production():
    app.dependency_overrides[get_commerce_service] = lambda: FakeCheckoutCommerceService()
    app.dependency_overrides[get_current_user] = override_user
    original_env = settings.app_env
    original_provider = settings.payment_provider
    settings.app_env = "production"
    settings.payment_provider = "internal"
    client = TestClient(app)

    response = client.post(
        "/api/checkout/session",
        json={"product_type": "subscription_plan"},
    )

    settings.app_env = original_env
    settings.payment_provider = original_provider
    app.dependency_overrides.clear()
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "payment_provider_not_configured"


def test_fastpay_webhook_marks_order_paid_after_valid_success_notification():
    service = FakeCheckoutCommerceService()
    app.dependency_overrides[get_commerce_service] = lambda: service
    app.dependency_overrides[get_payment_provider] = lambda: FakePaymentProvider()
    client = TestClient(app)

    response = client.post(
        "/api/commerce/webhook/fastpay",
        data={"out_trade_no": "wcmi-43", "trade_status": "TRADE_SUCCESS", "sign": "valid"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 200
    assert response.text == "success"
    assert service.paid_order_ids == [43]


def test_fastpay_webhook_rejects_invalid_signature_before_unlocking_order():
    service = FakeCheckoutCommerceService()
    app.dependency_overrides[get_commerce_service] = lambda: service
    app.dependency_overrides[get_payment_provider] = lambda: FakePaymentProvider()
    client = TestClient(app)

    response = client.post(
        "/api/commerce/webhook/fastpay",
        data={"out_trade_no": "wcmi-43", "trade_status": "TRADE_SUCCESS", "sign": "bad"},
    )

    app.dependency_overrides.clear()
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_payment_signature"
    assert service.paid_order_ids == []
