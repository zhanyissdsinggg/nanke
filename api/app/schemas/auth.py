from __future__ import annotations

import re

from pydantic import BaseModel, Field, field_validator

from app.db.models import UserRole


EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class EmailPasswordRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        normalized = value.strip().lower()
        if not EMAIL_PATTERN.match(normalized):
            raise ValueError("Invalid email address")
        return normalized


class PublicUser(BaseModel):
    id: int
    email: str
    role: UserRole
    is_active: bool


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: PublicUser


class PasswordResetRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        normalized = value.strip().lower()
        if not EMAIL_PATTERN.match(normalized):
            raise ValueError("Invalid email address")
        return normalized


class PasswordResetRequestResponse(BaseModel):
    status: str
    message: str


class OAuthStartRequest(BaseModel):
    next: str = "/"


class OAuthStartResponse(BaseModel):
    provider: str
    status: str
    next: str
    message: str
    authorization_url: str | None = None


class UserListResponse(BaseModel):
    users: list[PublicUser]


class UserStatusUpdate(BaseModel):
    is_active: bool
