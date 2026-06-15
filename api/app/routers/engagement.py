from __future__ import annotations

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import NewsletterSubscription, User, WatchlistItem
from app.schemas.engagement import (
    NewsletterSubscribe,
    NewsletterSubscriptionResponse,
    WatchlistCreate,
    WatchlistItemResponse,
    WatchlistResponse,
)
from app.security import get_current_user

router = APIRouter(tags=["engagement"])


def _watchlist_response(item: WatchlistItem) -> WatchlistItemResponse:
    return WatchlistItemResponse(id=item.id, match_id=item.match_id, match_label=item.match_label)


@router.get("/api/me/watchlist", response_model=WatchlistResponse)
def list_watchlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WatchlistResponse:
    items = (
        db.query(WatchlistItem)
        .filter(WatchlistItem.user_id == current_user.id)
        .order_by(WatchlistItem.created_at.desc(), WatchlistItem.id.desc())
        .all()
    )
    return WatchlistResponse(items=[_watchlist_response(item) for item in items])


@router.post("/api/me/watchlist", response_model=WatchlistItemResponse, status_code=status.HTTP_201_CREATED)
def add_watchlist_item(
    payload: WatchlistCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WatchlistItemResponse:
    existing = (
        db.query(WatchlistItem)
        .filter(WatchlistItem.user_id == current_user.id, WatchlistItem.match_id == payload.match_id)
        .one_or_none()
    )
    if existing is not None:
        if existing.match_label != payload.match_label:
            existing.match_label = payload.match_label
            db.commit()
            db.refresh(existing)
        return _watchlist_response(existing)

    item = WatchlistItem(user_id=current_user.id, match_id=payload.match_id, match_label=payload.match_label)
    db.add(item)
    db.commit()
    db.refresh(item)
    return _watchlist_response(item)


@router.delete("/api/me/watchlist/{match_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_watchlist_item(
    match_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    item = (
        db.query(WatchlistItem)
        .filter(WatchlistItem.user_id == current_user.id, WatchlistItem.match_id == match_id)
        .one_or_none()
    )
    if item is not None:
        db.delete(item)
        db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/api/newsletter", response_model=NewsletterSubscriptionResponse, status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(
    payload: NewsletterSubscribe,
    response: Response,
    db: Session = Depends(get_db),
) -> NewsletterSubscriptionResponse:
    existing = (
        db.query(NewsletterSubscription)
        .filter(NewsletterSubscription.email == payload.email)
        .one_or_none()
    )
    if existing is not None:
        if payload.source and existing.source != payload.source:
            existing.source = payload.source
            db.commit()
            db.refresh(existing)
        response.status_code = status.HTTP_200_OK
        return NewsletterSubscriptionResponse(id=existing.id, email=existing.email, source=existing.source)

    subscription = NewsletterSubscription(email=payload.email, source=payload.source)
    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    return NewsletterSubscriptionResponse(id=subscription.id, email=subscription.email, source=subscription.source)
