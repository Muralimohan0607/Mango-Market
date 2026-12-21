from typing import Callable, Optional
from uuid import UUID

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import decode_access_token
from app.models.user import User

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedError("Missing or invalid Authorization Bearer token.")
    try:
        payload = decode_access_token(credentials.credentials)
        user_id = UUID(payload["sub"])
    except (ValueError, KeyError) as exc:
        raise UnauthorizedError("Invalid or expired access token.") from exc

    user = (
        db.query(User)
        .options(joinedload(User.roles))
        .filter(User.id == user_id)
        .first()
    )
    if not user or user.status == "suspended":
        raise UnauthorizedError("Account not found or suspended.")
    return user


def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if credentials is None:
        return None
    try:
        return get_current_user(credentials, db)
    except UnauthorizedError:
        return None


def require_roles(*allowed_roles: str) -> Callable:
    """Dependency factory enforcing server-side role-based authorization."""

    def _checker(current_user: User = Depends(get_current_user)) -> User:
        user_roles = {r.role for r in current_user.roles}
        if "admin" in user_roles:
            return current_user
        if not user_roles.intersection(allowed_roles):
            raise ForbiddenError(
                f"Requires one of the following roles: {', '.join(allowed_roles)}."
            )
        return current_user

    return _checker
