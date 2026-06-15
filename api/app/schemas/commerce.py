from __future__ import annotations

from pydantic import BaseModel, Field

from app.db.models import OrderStatus, ProductType


class PredictionReportCreate(BaseModel):
    package_id: int
    match_id: str = Field(min_length=1, max_length=255)
    title: str = Field(min_length=1, max_length=255)
    content_markdown: str = Field(min_length=1)
    prediction_summary: str = Field(min_length=1)
    is_published: bool = False


class PredictionReportResponse(BaseModel):
    id: int
    package_id: int
    match_id: str
    title: str
    content_markdown: str
    prediction_summary: str
    is_published: bool


class PredictionPackageCreate(BaseModel):
    slug: str = Field(min_length=1, max_length=255)
    title: str = Field(min_length=1, max_length=255)
    summary: str = Field(min_length=1)
    price_cents: int = Field(ge=0)
    is_published: bool = False


class PredictionPackageResponse(PredictionPackageCreate):
    id: int
    reports: list[PredictionReportResponse] = []


class PredictionPackageListResponse(BaseModel):
    packages: list[PredictionPackageResponse]


class SubscriptionPlanCreate(BaseModel):
    slug: str = Field(min_length=1, max_length=255)
    title: str = Field(min_length=1, max_length=255)
    summary: str = Field(min_length=1)
    price_cents: int = Field(ge=0)
    is_published: bool = False
    package_ids: list[int] = []


class SubscriptionPlanResponse(SubscriptionPlanCreate):
    id: int


class SubscriptionPlanListResponse(BaseModel):
    plans: list[SubscriptionPlanResponse]


class OrderCreate(BaseModel):
    product_type: ProductType
    product_id: int


class OrderResponse(BaseModel):
    id: int
    user_id: int
    product_type: ProductType
    product_id: int
    status: OrderStatus
    amount_cents: int


class CheckoutSessionCreate(BaseModel):
    product_type: ProductType
    product_id: int | None = None


class CheckoutSessionResponse(BaseModel):
    provider: str
    order: OrderResponse
    checkout_url: str
    success_url: str
