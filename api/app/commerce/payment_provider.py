from __future__ import annotations

import base64
import time
from dataclasses import dataclass
from typing import Any

import httpx
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from fastapi import HTTPException, Request, status

from app.config import settings
from app.db.models import Order


class PaymentProviderError(RuntimeError):
    pass


@dataclass(frozen=True)
class PaymentSession:
    provider: str
    checkout_url: str
    success_url: str


class InternalPaymentProvider:
    provider_name = "internal"

    def create_checkout_session(self, order: Order, *, request: Request) -> PaymentSession:
        if settings.app_env.lower() == "production":
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "error": {
                        "code": "payment_provider_not_configured",
                        "message": "Production checkout requires a real payment provider.",
                    }
                },
            )
        return PaymentSession(
            provider=self.provider_name,
            checkout_url=f"/checkout?order_id={order.id}&status=pending",
            success_url=f"/checkout?order_id={order.id}&status=success",
        )


class FastpayProvider:
    provider_name = "fastpay"

    def __init__(
        self,
        *,
        base_url: str | None = None,
        merchant_id: str | None = None,
        private_key: str | None = None,
        platform_public_key: str | None = None,
        pay_type: str | None = None,
    ):
        self.base_url = (base_url or settings.fastpay_base_url).rstrip("/")
        self.merchant_id = merchant_id or settings.fastpay_merchant_id
        self.private_key = private_key or settings.fastpay_private_key
        self.platform_public_key = platform_public_key or settings.fastpay_public_key
        self.pay_type = pay_type or settings.fastpay_pay_type

    def create_checkout_session(self, order: Order, *, request: Request) -> PaymentSession:
        self._require_configured()
        site_url = settings.public_site_url.rstrip("/") or str(request.base_url).rstrip("/")
        out_trade_no = order_out_trade_no(order.id)
        payload = {
            "pid": self.merchant_id,
            "method": "jump",
            "device": "pc",
            "type": self.pay_type,
            "out_trade_no": out_trade_no,
            "notify_url": f"{site_url}/api/commerce/webhook/fastpay",
            "return_url": f"{site_url}/checkout?order_id={order.id}&status=success",
            "name": "Premium Predictions",
            "money": cents_to_money(order.amount_cents),
            "clientip": request.client.host if request.client else "127.0.0.1",
            "param": str(order.id),
            "timestamp": str(int(time.time())),
            "sign_type": "RSA",
        }
        payload["sign"] = sign_params(payload, self.private_key)

        try:
            response = httpx.post(f"{self.base_url}/api/pay/create", data=payload, timeout=15)
            response.raise_for_status()
            data = response.json()
        except Exception as error:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail={"error": {"code": "payment_provider_error", "message": "Could not create payment session."}},
            ) from error

        if int(data.get("code", -1)) != 0:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail={
                    "error": {
                        "code": "payment_provider_rejected",
                        "message": str(data.get("msg") or "Payment provider rejected the order."),
                    }
                },
            )

        pay_info = str(data.get("pay_info") or "")
        if not pay_info:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail={"error": {"code": "payment_redirect_missing", "message": "Payment provider did not return a checkout URL."}},
            )

        return PaymentSession(
            provider=self.provider_name,
            checkout_url=pay_info,
            success_url=f"/checkout?order_id={order.id}&status=success",
        )

    def verify_notification(self, params: dict[str, str]) -> bool:
        if not self.platform_public_key:
            return False
        signature = params.get("sign")
        if not signature:
            return False
        signed_text = build_signing_text(params)
        public_key = serialization.load_pem_public_key(format_public_key(self.platform_public_key).encode("utf-8"))
        try:
            public_key.verify(
                base64.b64decode(signature),
                signed_text.encode("utf-8"),
                padding.PKCS1v15(),
                hashes.SHA256(),
            )
        except Exception:
            return False
        return True

    def _require_configured(self) -> None:
        if not self.merchant_id or not self.private_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "error": {
                        "code": "payment_provider_not_configured",
                        "message": "Fastpay merchant credentials are not configured.",
                    }
                },
            )


def get_configured_payment_provider() -> FastpayProvider | InternalPaymentProvider:
    provider = settings.payment_provider.strip().lower()
    if provider == "internal":
        return InternalPaymentProvider()
    if provider == "fastpay":
        return FastpayProvider()
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail={"error": {"code": "payment_provider_not_supported", "message": "Payment provider is not supported."}},
    )


def order_out_trade_no(order_id: int) -> str:
    return f"wcmi-{order_id}"


def order_id_from_out_trade_no(out_trade_no: str) -> int | None:
    if not out_trade_no.startswith("wcmi-"):
        return None
    try:
        return int(out_trade_no.removeprefix("wcmi-"))
    except ValueError:
        return None


def cents_to_money(amount_cents: int) -> str:
    return f"{amount_cents / 100:.2f}"


def build_signing_text(params: dict[str, Any]) -> str:
    pairs = []
    for key in sorted(params):
        value = params[key]
        if key in {"sign", "sign_type"} or value is None or value == "":
            continue
        pairs.append(f"{key}={value}")
    return "&".join(pairs)


def sign_params(params: dict[str, Any], private_key_text: str) -> str:
    private_key = serialization.load_pem_private_key(format_private_key(private_key_text).encode("utf-8"), password=None)
    signature = private_key.sign(
        build_signing_text(params).encode("utf-8"),
        padding.PKCS1v15(),
        hashes.SHA256(),
    )
    return base64.b64encode(signature).decode("ascii")


def format_private_key(key: str) -> str:
    return format_pem_key(key, "PRIVATE KEY")


def format_public_key(key: str) -> str:
    return format_pem_key(key, "PUBLIC KEY")


def format_pem_key(key: str, label: str) -> str:
    stripped = key.strip().replace("\\n", "\n")
    if stripped.startswith("-----BEGIN"):
        return stripped
    body = "".join(stripped.split())
    lines = "\n".join(body[index : index + 64] for index in range(0, len(body), 64))
    return f"-----BEGIN {label}-----\n{lines}\n-----END {label}-----\n"
