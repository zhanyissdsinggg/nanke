from __future__ import annotations

from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models import (
    Order,
    OrderStatus,
    PredictionPackage,
    PredictionReport,
    ProductType,
    SubscriptionPlan,
    UserEntitlement,
)
from app.schemas.commerce import (
    OrderResponse,
    PredictionPackageCreate,
    PredictionPackageResponse,
    PredictionReportCreate,
    PredictionReportResponse,
    SubscriptionPlanCreate,
    SubscriptionPlanResponse,
)


PREMIUM_PREDICTIONS_PLAN_SLUG = "premium-predictions"


class CommerceService:
    def __init__(self, db: Session):
        self.db = db

    def create_prediction_package(self, payload: PredictionPackageCreate) -> PredictionPackage:
        package = PredictionPackage(**payload.model_dump())
        self.db.add(package)
        self.db.commit()
        self.db.refresh(package)
        return package

    def update_prediction_package(self, package_id: int, patch: dict) -> PredictionPackage:
        package = self._get_package(package_id)
        for key, value in patch.items():
            if value is not None and hasattr(package, key):
                setattr(package, key, value)
        self.db.commit()
        self.db.refresh(package)
        return package

    def list_published_packages(self) -> list[PredictionPackageResponse]:
        packages = (
            self.db.query(PredictionPackage)
            .filter(PredictionPackage.is_published.is_(True))
            .order_by(PredictionPackage.id.desc())
            .all()
        )
        return [self._package_response(package, include_reports=False) for package in packages]

    def get_published_package(self, package_id: int) -> PredictionPackageResponse:
        package = self._get_package(package_id)
        if not package.is_published:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "package_not_found", "message": "Prediction package not found"}},
            )
        return self._package_response(package, include_reports=True, include_report_body=False)

    def get_entitled_package(self, package_id: int, user_id: int) -> PredictionPackageResponse:
        package = self._get_package(package_id)
        if not package.is_published:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "package_not_found", "message": "Prediction package not found"}},
            )
        if not self.user_has_package_access(user_id, package_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={
                    "error": {
                        "code": "package_not_unlocked",
                        "message": "Purchase this prediction package before reading reports.",
                    }
                },
            )
        return self._package_response(package, include_reports=True, include_report_body=True)

    def create_report(self, payload: PredictionReportCreate) -> PredictionReport:
        self._get_package(payload.package_id)
        report = PredictionReport(**payload.model_dump())
        self.db.add(report)
        self.db.commit()
        self.db.refresh(report)
        return report

    def get_public_report(self, report_id: int) -> PredictionReportResponse:
        report = self._get_report(report_id)
        if not report.is_published or not report.package.is_published:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "report_not_found", "message": "Prediction report not found"}},
            )
        return self._report_response(report, include_body=False)

    def get_entitled_report(self, report_id: int, user_id: int) -> PredictionReportResponse:
        report = self._get_report(report_id)
        if not report.is_published or not report.package.is_published:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "report_not_found", "message": "Prediction report not found"}},
            )
        if not self.user_has_package_access(user_id, report.package_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"error": {"code": "report_not_unlocked", "message": "Upgrade or unlock this report before reading it."}},
            )
        return self._report_response(report, include_body=True)

    def update_report(self, report_id: int, patch: dict) -> PredictionReport:
        report = self.db.get(PredictionReport, report_id)
        if report is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "report_not_found", "message": "Prediction report not found"}},
            )
        for key, value in patch.items():
            if value is not None and hasattr(report, key):
                setattr(report, key, value)
        self.db.commit()
        self.db.refresh(report)
        return report

    def create_subscription_plan(self, payload: SubscriptionPlanCreate) -> SubscriptionPlan:
        for package_id in payload.package_ids:
            self._get_package(package_id)
        plan = SubscriptionPlan(**payload.model_dump())
        self.db.add(plan)
        self.db.commit()
        self.db.refresh(plan)
        return plan

    def list_published_subscription_plans(self) -> list[SubscriptionPlan]:
        return (
            self.db.query(SubscriptionPlan)
            .filter(SubscriptionPlan.is_published.is_(True))
            .order_by(SubscriptionPlan.price_cents.asc())
            .all()
        )

    def ensure_premium_predictions_plan(self) -> SubscriptionPlan:
        existing = (
            self.db.query(SubscriptionPlan)
            .filter(SubscriptionPlan.slug == PREMIUM_PREDICTIONS_PLAN_SLUG)
            .one_or_none()
        )
        if existing is not None:
            return existing

        package_ids = [
            package.id
            for package in self.db.query(PredictionPackage)
            .filter(PredictionPackage.is_published.is_(True))
            .order_by(PredictionPackage.id.asc())
            .all()
        ]
        plan = SubscriptionPlan(
            slug=PREMIUM_PREDICTIONS_PLAN_SLUG,
            title="Premium Predictions",
            summary="Unlock premium match predictions, reports, and model notes.",
            price_cents=1900,
            is_published=True,
            package_ids=package_ids,
        )
        self.db.add(plan)
        try:
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            plan = (
                self.db.query(SubscriptionPlan)
                .filter(SubscriptionPlan.slug == PREMIUM_PREDICTIONS_PLAN_SLUG)
                .one()
            )
        else:
            self.db.refresh(plan)
        return plan

    def create_premium_predictions_order(self, user_id: int) -> Order:
        plan = self.ensure_premium_predictions_plan()
        return self.create_order(user_id, ProductType.SUBSCRIPTION_PLAN, plan.id)

    def create_order(self, user_id: int, product_type: ProductType, product_id: int) -> Order:
        pending = (
            self.db.query(Order)
            .filter(
                Order.user_id == user_id,
                Order.product_type == product_type,
                Order.product_id == product_id,
                Order.status == OrderStatus.PENDING,
            )
            .one_or_none()
        )
        if pending is not None:
            return pending

        amount = self._product_price(product_type, product_id)
        order = Order(
            user_id=user_id,
            product_type=product_type,
            product_id=product_id,
            status=OrderStatus.PENDING,
            amount_cents=amount,
        )
        self.db.add(order)
        self.db.commit()
        self.db.refresh(order)
        return order

    def mark_order_paid(self, order_id: int) -> Order:
        order = self.db.get(Order, order_id)
        if order is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "order_not_found", "message": "Order not found"}},
            )
        if order.status != OrderStatus.PAID:
            order.status = OrderStatus.PAID
            order.paid_at = datetime.now(timezone.utc)
        self._unlock_order(order)
        self.db.commit()
        self.db.refresh(order)
        return order

    def mark_user_order_paid(self, order_id: int, user_id: int) -> Order:
        order = self.db.get(Order, order_id)
        if order is None or order.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "order_not_found", "message": "Order not found"}},
            )
        if order.status != OrderStatus.PAID:
            order.status = OrderStatus.PAID
            order.paid_at = datetime.now(timezone.utc)
        self._unlock_order(order)
        self.db.commit()
        self.db.refresh(order)
        return order

    def list_entitlements(self, user_id: int) -> list[UserEntitlement]:
        return self.db.query(UserEntitlement).filter(UserEntitlement.user_id == user_id).all()

    def user_has_package_access(self, user_id: int, package_id: int) -> bool:
        return (
            self.db.query(UserEntitlement)
            .filter(UserEntitlement.user_id == user_id, UserEntitlement.package_id == package_id)
            .first()
            is not None
        )

    def _unlock_order(self, order: Order) -> None:
        package_ids = self._package_ids_for_order(order)
        for package_id in package_ids:
            entitlement = UserEntitlement(
                user_id=order.user_id,
                package_id=package_id,
                source_order_id=order.id,
            )
            self.db.add(entitlement)
            try:
                self.db.flush()
            except IntegrityError:
                self.db.rollback()
                order = self.db.get(Order, order.id)
                if order is not None:
                    order.status = OrderStatus.PAID

    def _package_ids_for_order(self, order: Order) -> list[int]:
        if order.product_type == ProductType.PREDICTION_PACKAGE:
            return [order.product_id]
        plan = self.db.get(SubscriptionPlan, order.product_id)
        if plan is None:
            return []
        return list(plan.package_ids)

    def _product_price(self, product_type: ProductType, product_id: int) -> int:
        if product_type == ProductType.PREDICTION_PACKAGE:
            return self._get_package(product_id).price_cents
        plan = self.db.get(SubscriptionPlan, product_id)
        if plan is None or not plan.is_published:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "plan_not_found", "message": "Subscription plan not found"}},
            )
        return plan.price_cents

    def _get_package(self, package_id: int) -> PredictionPackage:
        package = self.db.get(PredictionPackage, package_id)
        if package is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "package_not_found", "message": "Prediction package not found"}},
            )
        return package

    def _get_report(self, report_id: int) -> PredictionReport:
        report = self.db.get(PredictionReport, report_id)
        if report is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "report_not_found", "message": "Prediction report not found"}},
            )
        return report

    @staticmethod
    def _report_response(report: PredictionReport, *, include_body: bool) -> PredictionReportResponse:
        return PredictionReportResponse(
            id=report.id,
            package_id=report.package_id,
            match_id=report.match_id,
            title=report.title,
            content_markdown=report.content_markdown if include_body else "",
            prediction_summary=report.prediction_summary,
            is_published=report.is_published,
        )

    def _package_response(
        self,
        package: PredictionPackage,
        *,
        include_reports: bool,
        include_report_body: bool = False,
    ) -> PredictionPackageResponse:
        reports = [
            self._report_response(report, include_body=include_report_body)
            for report in package.reports
            if include_reports and report.is_published
        ]
        return PredictionPackageResponse(
            id=package.id,
            slug=package.slug,
            title=package.title,
            summary=package.summary,
            price_cents=package.price_cents,
            is_published=package.is_published,
            reports=reports,
        )


def order_response(order: Order) -> OrderResponse:
    return OrderResponse(
        id=order.id,
        user_id=order.user_id,
        product_type=order.product_type,
        product_id=order.product_id,
        status=order.status,
        amount_cents=order.amount_cents,
    )


def package_response(package: PredictionPackage) -> PredictionPackageResponse:
    return PredictionPackageResponse(
        id=package.id,
        slug=package.slug,
        title=package.title,
        summary=package.summary,
        price_cents=package.price_cents,
        is_published=package.is_published,
        reports=[],
    )


def report_response(report: PredictionReport) -> PredictionReportResponse:
    return PredictionReportResponse(
        id=report.id,
        package_id=report.package_id,
        match_id=report.match_id,
        title=report.title,
        content_markdown=report.content_markdown,
        prediction_summary=report.prediction_summary,
        is_published=report.is_published,
    )


def plan_response(plan: SubscriptionPlan) -> SubscriptionPlanResponse:
    return SubscriptionPlanResponse(
        id=plan.id,
        slug=plan.slug,
        title=plan.title,
        summary=plan.summary,
        price_cents=plan.price_cents,
        is_published=plan.is_published,
        package_ids=list(plan.package_ids),
    )
