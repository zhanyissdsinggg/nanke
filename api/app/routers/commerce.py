from __future__ import annotations

from urllib.parse import parse_qs

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.commerce.service import (
    CommerceService,
    order_response,
    package_response,
    plan_response,
    report_response,
)
from app.commerce.payment_provider import get_configured_payment_provider, order_id_from_out_trade_no
from app.db.database import get_db
from app.db.models import User
from app.schemas.commerce import (
    CheckoutSessionCreate,
    CheckoutSessionResponse,
    OrderCreate,
    OrderResponse,
    PredictionPackageCreate,
    PredictionPackageListResponse,
    PredictionPackageResponse,
    PredictionReportCreate,
    PredictionReportResponse,
    SubscriptionPlanCreate,
    SubscriptionPlanListResponse,
    SubscriptionPlanResponse,
)
from app.security import get_current_user, require_admin, require_staff
from app.db.models import ProductType

router = APIRouter(tags=["commerce"])


def get_commerce_service(db: Session = Depends(get_db)) -> CommerceService:
    return CommerceService(db)


def get_payment_provider():
    return get_configured_payment_provider()


@router.get("/api/prediction-packages", response_model=PredictionPackageListResponse)
def list_prediction_packages(
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionPackageListResponse:
    return PredictionPackageListResponse(packages=service.list_published_packages())


@router.get("/api/subscription-plans", response_model=SubscriptionPlanListResponse)
def list_subscription_plans(service: CommerceService = Depends(get_commerce_service)) -> SubscriptionPlanListResponse:
    return SubscriptionPlanListResponse(
        plans=[plan_response(plan) for plan in service.list_published_subscription_plans()]
    )


@router.get("/api/prediction-packages/{package_id}", response_model=PredictionPackageResponse)
def get_prediction_package(
    package_id: int,
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionPackageResponse:
    package = service.get_published_package(package_id)
    for report in package.reports:
        report.content_markdown = ""
    return package


@router.get("/api/me/prediction-packages/{package_id}", response_model=PredictionPackageResponse)
def get_my_prediction_package(
    package_id: int,
    current_user: User = Depends(get_current_user),
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionPackageResponse:
    return service.get_entitled_package(package_id, current_user.id)


@router.get("/api/reports/{report_id}", response_model=PredictionReportResponse)
def get_public_report(
    report_id: int,
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionReportResponse:
    return service.get_public_report(report_id)


@router.get("/api/me/reports/{report_id}", response_model=PredictionReportResponse)
def get_my_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionReportResponse:
    return service.get_entitled_report(report_id, current_user.id)


@router.post(
    "/api/admin/prediction-packages",
    response_model=PredictionPackageResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_prediction_package(
    payload: PredictionPackageCreate,
    _staff: User = Depends(require_staff),
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionPackageResponse:
    return package_response(service.create_prediction_package(payload))


@router.patch("/api/admin/prediction-packages/{package_id}", response_model=PredictionPackageResponse)
def update_prediction_package(
    package_id: int,
    payload: dict,
    _staff: User = Depends(require_staff),
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionPackageResponse:
    return package_response(service.update_prediction_package(package_id, payload))


@router.post(
    "/api/admin/prediction-reports",
    response_model=PredictionReportResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_prediction_report(
    payload: PredictionReportCreate,
    _staff: User = Depends(require_staff),
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionReportResponse:
    return report_response(service.create_report(payload))


@router.patch("/api/admin/prediction-reports/{report_id}", response_model=PredictionReportResponse)
def update_prediction_report(
    report_id: int,
    payload: dict,
    _staff: User = Depends(require_staff),
    service: CommerceService = Depends(get_commerce_service),
) -> PredictionReportResponse:
    return report_response(service.update_report(report_id, payload))


@router.post("/api/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    current_user: User = Depends(get_current_user),
    service: CommerceService = Depends(get_commerce_service),
) -> OrderResponse:
    return order_response(service.create_order(current_user.id, payload.product_type, payload.product_id))


@router.post("/api/checkout/session", response_model=CheckoutSessionResponse, status_code=status.HTTP_201_CREATED)
def create_checkout_session(
    payload: CheckoutSessionCreate,
    request: Request,
    current_user: User = Depends(get_current_user),
    service: CommerceService = Depends(get_commerce_service),
    payment_provider=Depends(get_payment_provider),
) -> CheckoutSessionResponse:
    if payload.product_type == ProductType.SUBSCRIPTION_PLAN and payload.product_id is None:
        order = service.create_premium_predictions_order(current_user.id)
    elif payload.product_id is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"error": {"code": "product_id_required", "message": "product_id is required for this product type"}},
        )
    else:
        order = service.create_order(current_user.id, payload.product_type, payload.product_id)
    normalized_order = order if isinstance(order, OrderResponse) else order_response(order)
    session = payment_provider.create_checkout_session(normalized_order, request=request)
    if isinstance(session, dict):
        provider = session["provider"]
        checkout_url = session["checkout_url"]
        success_url = session["success_url"]
    else:
        provider = session.provider
        checkout_url = session.checkout_url
        success_url = session.success_url
    return CheckoutSessionResponse(
        provider=provider,
        order=normalized_order,
        checkout_url=checkout_url,
        success_url=success_url,
    )


@router.post("/api/commerce/webhook/fastpay")
async def fastpay_payment_webhook(
    request: Request,
    service: CommerceService = Depends(get_commerce_service),
    payment_provider=Depends(get_payment_provider),
) -> Response:
    body = (await request.body()).decode("utf-8")
    params = {key: values[-1] for key, values in parse_qs(body, keep_blank_values=True).items()}
    if getattr(payment_provider, "provider_name", "") != "fastpay":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"error": {"code": "payment_provider_not_configured", "message": "Fastpay is not configured."}},
        )
    if not payment_provider.verify_notification(params):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": {"code": "invalid_payment_signature", "message": "Invalid payment notification signature."}},
        )
    if params.get("trade_status") == "TRADE_SUCCESS":
        order_id = order_id_from_out_trade_no(params.get("out_trade_no", ""))
        if order_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={"error": {"code": "invalid_payment_order", "message": "Payment notification order id is invalid."}},
            )
        service.mark_order_paid(order_id)
    return Response(content="success", media_type="text/plain")


@router.patch("/api/admin/orders/{order_id}/paid", response_model=OrderResponse)
def mark_order_paid(
    order_id: int,
    _admin: User = Depends(require_admin),
    service: CommerceService = Depends(get_commerce_service),
) -> OrderResponse:
    return order_response(service.mark_order_paid(order_id))


@router.post(
    "/api/admin/subscription-plans",
    response_model=SubscriptionPlanResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_subscription_plan(
    payload: SubscriptionPlanCreate,
    _staff: User = Depends(require_staff),
    service: CommerceService = Depends(get_commerce_service),
) -> SubscriptionPlanResponse:
    return plan_response(service.create_subscription_plan(payload))
