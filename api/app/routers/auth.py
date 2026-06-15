from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.service import AuthService
from app.db.database import get_db
from app.rate_limit import get_rate_limit_redis, require_rate_limit
from app.db.models import User
from app.schemas.auth import (
    AuthTokenResponse,
    EmailPasswordRequest,
    OAuthStartRequest,
    OAuthStartResponse,
    PasswordResetRequest,
    PasswordResetRequestResponse,
    PublicUser,
)
from app.security import get_current_user

router = APIRouter(tags=["auth"])


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(db, redis_client=get_rate_limit_redis())


def _auth_failed() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail={"error": {"code": "invalid_credentials", "message": "Invalid email or password"}},
    )


def _account_locked() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_423_LOCKED,
        detail={
            "error": {
                "code": "account_temporarily_locked",
                "message": "Account is temporarily locked after repeated failed login attempts",
            }
        },
    )


@router.post(
    "/api/auth/register",
    response_model=PublicUser,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_rate_limit("auth-register", limit=10, window_seconds=60))],
)
def register(payload: EmailPasswordRequest, service: AuthService = Depends(get_auth_service)) -> PublicUser:
    try:
        return service.register(payload)
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={"error": {"code": "email_already_registered", "message": "Email already registered"}},
        ) from exc


@router.post(
    "/api/auth/login",
    response_model=AuthTokenResponse,
    dependencies=[Depends(require_rate_limit("auth-login", limit=10, window_seconds=60))],
)
def login(payload: EmailPasswordRequest, service: AuthService = Depends(get_auth_service)) -> AuthTokenResponse:
    token = service.login(payload)
    if token is None:
        if service.is_login_locked(payload.email):
            raise _account_locked()
        raise _auth_failed()
    return token


@router.post(
    "/api/admin/auth/login",
    response_model=AuthTokenResponse,
    dependencies=[Depends(require_rate_limit("admin-auth-login", limit=10, window_seconds=60))],
)
def admin_login(
    payload: EmailPasswordRequest,
    service: AuthService = Depends(get_auth_service),
) -> AuthTokenResponse:
    token = service.admin_login(payload)
    if token is None:
        if service.is_login_locked(payload.email):
            raise _account_locked()
        raise _auth_failed()
    return token


@router.post(
    "/api/auth/password-reset/request",
    response_model=PasswordResetRequestResponse,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(require_rate_limit("auth-password-reset", limit=5, window_seconds=60))],
)
def request_password_reset(_payload: PasswordResetRequest) -> PasswordResetRequestResponse:
    return PasswordResetRequestResponse(
        status="accepted",
        message="If this email is registered, password reset instructions will be sent.",
    )


@router.post("/api/auth/oauth/{provider}/start", response_model=OAuthStartResponse)
def start_oauth(provider: str, payload: OAuthStartRequest) -> OAuthStartResponse:
    normalized_provider = provider.strip().lower()
    if normalized_provider not in {"google", "apple"}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": {"code": "oauth_provider_not_supported", "message": "OAuth provider is not supported"}},
        )
    safe_next = payload.next if payload.next.startswith("/") and not payload.next.startswith("//") else "/"
    return OAuthStartResponse(
        provider=normalized_provider,
        status="not_configured",
        next=safe_next,
        message=f"{normalized_provider.title()} sign-in is not configured yet.",
    )


@router.get("/api/me", response_model=PublicUser)
def me(current_user: User = Depends(get_current_user)) -> PublicUser:
    return PublicUser(
        id=current_user.id,
        email=current_user.email,
        role=current_user.role,
        is_active=current_user.is_active,
    )
