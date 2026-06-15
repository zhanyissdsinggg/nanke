from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.auth import PublicUser, UserListResponse, UserStatusUpdate
from app.security import require_admin, require_staff
from app.services.admin_user_service import AdminUserService

router = APIRouter(prefix="/api/admin/users", tags=["admin-users"])


def get_admin_user_service(db: Session = Depends(get_db)) -> AdminUserService:
    return AdminUserService(db)


@router.get("", response_model=UserListResponse)
def list_users(
    _staff: PublicUser = Depends(require_staff),
    service: AdminUserService = Depends(get_admin_user_service),
) -> UserListResponse:
    return UserListResponse(users=service.list_users())


@router.patch("/{user_id}/status", response_model=PublicUser)
def update_user_status(
    user_id: int,
    payload: UserStatusUpdate,
    _admin: PublicUser = Depends(require_admin),
    service: AdminUserService = Depends(get_admin_user_service),
) -> PublicUser:
    return service.set_user_active(user_id=user_id, is_active=payload.is_active)
