from __future__ import annotations

import hashlib
import hmac
import os

from sqlalchemy.orm import Session

from app.auth.tokens import create_access_token
from app.config import settings
from app.db.models import User, UserRole
from app.schemas.auth import AuthTokenResponse, EmailPasswordRequest, PublicUser


class AuthService:
    failed_login_limit = 5
    failed_login_window_seconds = 900

    def __init__(self, db: Session, redis_client=None):
        self.db = db
        self.redis_client = redis_client

    def register(self, payload: EmailPasswordRequest) -> PublicUser:
        return self._public_user(self.register_email_user(payload.email, payload.password))

    def login(self, payload: EmailPasswordRequest) -> AuthTokenResponse | None:
        return self.authenticate_email_user(payload.email, payload.password)

    def admin_login(self, payload: EmailPasswordRequest) -> AuthTokenResponse | None:
        return self.authenticate_admin_user(payload.email, payload.password)

    def register_email_user(
        self,
        email: str,
        password: str,
        role: UserRole = UserRole.USER,
    ) -> User:
        user = User(
            email=email.strip().lower(),
            password_hash=hash_password(password),
            role=role,
            is_active=True,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def authenticate_email_user(self, email: str, password: str) -> AuthTokenResponse | None:
        normalized_email = self._normalize_email(email)
        if self.is_login_locked(normalized_email):
            return None
        user = self._find_by_email(email)
        if user is None or not user.is_active or not verify_password(password, user.password_hash):
            self._record_failed_login(normalized_email)
            return None
        self._clear_failed_login(normalized_email)
        return self._token_response(user)

    def authenticate_admin_user(self, email: str, password: str) -> AuthTokenResponse | None:
        normalized_email = self._normalize_email(email)
        if self.is_login_locked(normalized_email):
            return None
        user = self._find_by_email(email)
        if user is None or user.role not in {UserRole.ADMIN, UserRole.OPERATOR}:
            self._record_failed_login(normalized_email)
            return None
        if not user.is_active or not verify_password(password, user.password_hash):
            self._record_failed_login(normalized_email)
            return None
        self._clear_failed_login(normalized_email)
        return self._token_response(user)

    def _find_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == self._normalize_email(email)).one_or_none()

    def is_login_locked(self, email: str) -> bool:
        if self.redis_client is None:
            return False
        try:
            count = self.redis_client.get(self._failed_login_key(email))
        except Exception:
            return False
        if count is None:
            return False
        if isinstance(count, bytes):
            count = count.decode("utf-8")
        return int(count) >= self.failed_login_limit

    def _record_failed_login(self, email: str) -> None:
        if self.redis_client is None:
            return
        try:
            key = self._failed_login_key(email)
            count = int(self.redis_client.incr(key))
            if count == 1:
                self.redis_client.expire(key, self.failed_login_window_seconds)
        except Exception:
            return

    def _clear_failed_login(self, email: str) -> None:
        if self.redis_client is None:
            return
        try:
            self.redis_client.delete(self._failed_login_key(email))
        except Exception:
            return

    def _failed_login_key(self, email: str) -> str:
        return f"auth:failed-login:{self._normalize_email(email)}"

    @staticmethod
    def _normalize_email(email: str) -> str:
        return email.strip().lower()

    def _token_response(self, user: User) -> AuthTokenResponse:
        return AuthTokenResponse(
            access_token=create_access_token(user.id, settings.auth_token_secret),
            token_type="bearer",
            user=self._public_user(user),
        )

    @staticmethod
    def _public_user(user: User) -> PublicUser:
        return PublicUser(id=user.id, email=user.email, role=user.role, is_active=user.is_active)


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 260_000)
    return f"pbkdf2_sha256${salt.hex()}${digest.hex()}"


def verify_password(password: str, password_hash: str) -> bool:
    try:
        algorithm, salt_hex, digest_hex = password_hash.split("$", 2)
    except ValueError:
        return False
    if algorithm != "pbkdf2_sha256":
        return False
    salt = bytes.fromhex(salt_hex)
    expected = bytes.fromhex(digest_hex)
    supplied = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 260_000)
    return hmac.compare_digest(expected, supplied)
