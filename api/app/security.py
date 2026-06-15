from __future__ import annotations

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.tokens import verify_access_token
from app.config import settings
from app.db.database import get_db
from app.db.models import User, UserRole


def _auth_error(code: str, message: str, status_code: int) -> HTTPException:
    return HTTPException(status_code=status_code, detail={"error": {"code": code, "message": message}})


def get_current_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise _auth_error("not_authenticated", "Login required", status.HTTP_401_UNAUTHORIZED)
    token = authorization.split(" ", 1)[1].strip()
    user_id = verify_access_token(token, settings.auth_token_secret)
    if user_id is None:
        raise _auth_error("not_authenticated", "Login required", status.HTTP_401_UNAUTHORIZED)
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise _auth_error("not_authenticated", "Login required", status.HTTP_401_UNAUTHORIZED)
    return user


def require_staff(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in {UserRole.ADMIN, UserRole.OPERATOR}:
        raise _auth_error("permission_denied", "Permission denied", status.HTTP_403_FORBIDDEN)
    return current_user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != UserRole.ADMIN:
        raise _auth_error("permission_denied", "Permission denied", status.HTTP_403_FORBIDDEN)
    return current_user
