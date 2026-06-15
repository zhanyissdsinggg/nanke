from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.commerce.service import CommerceService
from app.db.database import Base
from app.db.models import OrderStatus, ProductType, User, UserRole
from app.schemas.commerce import (
    PredictionPackageCreate,
    PredictionReportCreate,
    SubscriptionPlanCreate,
)


def build_service():
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(email="fan@example.com", password_hash="hash", role=UserRole.USER, is_active=True)
    session.add(user)
    session.commit()
    session.refresh(user)
    return CommerceService(session), session, user


def test_package_order_creation_is_idempotent_for_pending_order():
    service, _session, user = build_service()
    package = service.create_prediction_package(
        PredictionPackageCreate(
            slug="daily-2026-06-11",
            title="6月11日预测包",
            summary="揭幕日重点场次",
            price_cents=9900,
            is_published=True,
        )
    )

    first = service.create_order(
        user_id=user.id,
        product_type=ProductType.PREDICTION_PACKAGE,
        product_id=package.id,
    )
    second = service.create_order(
        user_id=user.id,
        product_type=ProductType.PREDICTION_PACKAGE,
        product_id=package.id,
    )

    assert first.id == second.id
    assert first.status == OrderStatus.PENDING
    assert first.amount_cents == 9900


def test_mark_order_paid_unlocks_package_access_once():
    service, session, user = build_service()
    package = service.create_prediction_package(
        PredictionPackageCreate(
            slug="daily-2026-06-12",
            title="6月12日预测包",
            summary="小组赛精选",
            price_cents=12900,
            is_published=True,
        )
    )
    order = service.create_order(user.id, ProductType.PREDICTION_PACKAGE, package.id)

    first = service.mark_order_paid(order.id)
    second = service.mark_order_paid(order.id)

    assert first.status == OrderStatus.PAID
    assert second.status == OrderStatus.PAID
    assert len(service.list_entitlements(user.id)) == 1
    assert service.user_has_package_access(user.id, package.id) is True
    assert session.query(type(service.list_entitlements(user.id)[0])).count() == 1


def test_plan_order_unlocks_all_published_packages_in_plan():
    service, _session, user = build_service()
    package_a = service.create_prediction_package(
        PredictionPackageCreate(slug="daily-a", title="A包", summary="A", price_cents=5000, is_published=True)
    )
    package_b = service.create_prediction_package(
        PredictionPackageCreate(slug="daily-b", title="B包", summary="B", price_cents=5000, is_published=True)
    )
    plan = service.create_subscription_plan(
        SubscriptionPlanCreate(
            slug="group-stage",
            title="小组赛套餐",
            summary="小组赛全包",
            price_cents=19900,
            is_published=True,
            package_ids=[package_a.id, package_b.id],
        )
    )

    order = service.create_order(user.id, ProductType.SUBSCRIPTION_PLAN, plan.id)
    service.mark_order_paid(order.id)

    assert service.user_has_package_access(user.id, package_a.id) is True
    assert service.user_has_package_access(user.id, package_b.id) is True


def test_report_can_be_created_and_edited_for_single_match():
    service, _session, _user = build_service()
    package = service.create_prediction_package(
        PredictionPackageCreate(
            slug="daily-report",
            title="报告包",
            summary="报告",
            price_cents=9900,
            is_published=False,
        )
    )

    report = service.create_report(
        PredictionReportCreate(
            package_id=package.id,
            match_id="arg-fra-2026",
            title="阿根廷 vs 法国深度报告",
            content_markdown="初版",
            prediction_summary="阿根廷略优",
            is_published=False,
        )
    )
    updated = service.update_report(report.id, {"content_markdown": "终版", "is_published": True})

    assert updated.match_id == "arg-fra-2026"
    assert updated.content_markdown == "终版"
    assert updated.is_published is True


def test_public_package_detail_redacts_published_report_body():
    service, _session, _user = build_service()
    package = service.create_prediction_package(
        PredictionPackageCreate(
            slug="daily-public",
            title="公开包",
            summary="公开摘要",
            price_cents=9900,
            is_published=True,
        )
    )
    service.create_report(
        PredictionReportCreate(
            package_id=package.id,
            match_id="arg-fra-2026",
            title="阿根廷 vs 法国深度报告",
            content_markdown="付费正文",
            prediction_summary="摘要可公开",
            is_published=True,
        )
    )

    detail = service.get_published_package(package.id)

    assert detail.reports[0].prediction_summary == "摘要可公开"
    assert detail.reports[0].content_markdown == ""


def test_member_package_detail_requires_entitlement():
    service, _session, user = build_service()
    package = service.create_prediction_package(
        PredictionPackageCreate(
            slug="daily-locked",
            title="锁定包",
            summary="锁定摘要",
            price_cents=9900,
            is_published=True,
        )
    )

    try:
        service.get_entitled_package(package.id, user.id)
    except Exception as error:
        assert getattr(error, "status_code") == 403
        assert error.detail["error"]["code"] == "package_not_unlocked"
    else:
        raise AssertionError("member package detail must require entitlement")


def test_member_package_detail_returns_report_body_after_unlock():
    service, _session, user = build_service()
    package = service.create_prediction_package(
        PredictionPackageCreate(
            slug="daily-unlocked",
            title="解锁包",
            summary="解锁摘要",
            price_cents=9900,
            is_published=True,
        )
    )
    service.create_report(
        PredictionReportCreate(
            package_id=package.id,
            match_id="arg-fra-2026",
            title="阿根廷 vs 法国深度报告",
            content_markdown="付费正文",
            prediction_summary="摘要可公开",
            is_published=True,
        )
    )
    order = service.create_order(user.id, ProductType.PREDICTION_PACKAGE, package.id)
    service.mark_order_paid(order.id)

    detail = service.get_entitled_package(package.id, user.id)

    assert detail.reports[0].content_markdown == "付费正文"
