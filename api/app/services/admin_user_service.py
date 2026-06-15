from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.db.models import User
from app.schemas.auth import PublicUser


class AdminUserService:
    def __init__(self, db: Session):
        self.db = db

    def list_users(self) -> list[PublicUser]:
        users = self.db.query(User).order_by(User.created_at.desc(), User.id.desc()).all()
        return [self._public_user(user) for user in users]

    def set_user_active(self, user_id: int, is_active: bool) -> PublicUser:
        user = self.db.get(User, user_id)
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": {"code": "user_not_found", "message": "User not found"}},
            )
        user.is_active = is_active
        self.db.commit()
        self.db.refresh(user)
        return self._public_user(user)

    @staticmethod
    def _public_user(user: User) -> PublicUser:
        return PublicUser(id=user.id, email=user.email, role=user.role, is_active=user.is_active)
