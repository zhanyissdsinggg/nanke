from __future__ import annotations

import re

from pydantic import BaseModel, Field, field_validator


EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class WatchlistCreate(BaseModel):
    match_id: str = Field(min_length=1, max_length=255)
    match_label: str = Field(min_length=1, max_length=255)


class WatchlistItemResponse(BaseModel):
    id: int
    match_id: str
    match_label: str


class WatchlistResponse(BaseModel):
    items: list[WatchlistItemResponse]


class NewsletterSubscribe(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    source: str | None = Field(default=None, max_length=100)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        email = value.strip().lower()
        if not EMAIL_PATTERN.match(email):
            raise ValueError("Invalid email address")
        return email


class NewsletterSubscriptionResponse(BaseModel):
    id: int
    email: str
    source: str | None = None
