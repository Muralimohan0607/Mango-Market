from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import ConflictError, NotFoundError, UnauthorizedError
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.engagement import AuditLog, NotificationPreference
from app.models.user import BuyerProfile, FarmerProfile, RefreshToken, User, UserRole
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserResponse


def to_user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        full_name=user.full_name,
        phone=user.phone,
        email=user.email,
        preferred_language=user.preferred_language,
        status=user.status,
        roles=user.role_names,
        created_at=user.created_at,
    )


def _issue_tokens(
    db: Session,
    user: User,
    user_agent: Optional[str] = None,
    ip_address: Optional[str] = None,
) -> TokenResponse:
    access_token, expires_in = create_access_token(str(user.id), user.role_names)
    raw_refresh, token_hash, expires_at = create_refresh_token(str(user.id))
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=expires_at,
            user_agent=user_agent,
            ip_address=ip_address,
        )
    )
    db.commit()
    return TokenResponse(
        access_token=access_token,
        refresh_token=raw_refresh,
        expires_in=expires_in,
        user=to_user_response(user),
    )


def register_user(
    db: Session,
    payload: RegisterRequest,
    user_agent: Optional[str] = None,
    ip_address: Optional[str] = None,
) -> TokenResponse:
    if db.query(User).filter(User.email == payload.email.lower()).first():
        raise ConflictError("An account with this email already exists.")
    if db.query(User).filter(User.phone == payload.phone).first():
        raise ConflictError("An account with this phone number already exists.")

    user = User(
        full_name=payload.full_name.strip(),
        phone=payload.phone.strip(),
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        preferred_language=payload.preferred_language,
        status="active",
    )
    db.add(user)
    db.flush()

    db.add(UserRole(user_id=user.id, role=payload.role))
    db.add(NotificationPreference(user_id=user.id))

    if payload.role in ("farmer", "seller", "wholesaler", "exporter"):
        db.add(
            FarmerProfile(
                user_id=user.id,
                farm_name=payload.business_name or f"{user.full_name}'s Orchard",
                business_type=payload.role,
                state=payload.state,
                district=payload.district,
                since_year=datetime.now(timezone.utc).year,
                verification_status="pending",
            )
        )
    else:
        db.add(
            BuyerProfile(
                user_id=user.id,
                business_name=payload.business_name,
                buyer_type=payload.role,
                state=payload.state,
                district=payload.district,
            )
        )

    db.add(
        AuditLog(
            actor_id=user.id,
            action="USER_REGISTERED",
            entity_type="user",
            entity_id=user.id,
            metadata_={"role": payload.role},
            ip_address=ip_address,
        )
    )
    db.commit()
    db.refresh(user)
    user = db.query(User).options(joinedload(User.roles)).filter(User.id == user.id).one()
    return _issue_tokens(db, user, user_agent=user_agent, ip_address=ip_address)


def login_user(
    db: Session,
    payload: LoginRequest,
    user_agent: Optional[str] = None,
    ip_address: Optional[str] = None,
) -> TokenResponse:
    user = (
        db.query(User)
        .options(joinedload(User.roles))
        .filter(User.email == payload.email.lower())
        .first()
    )
    if not user or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise UnauthorizedError("Invalid email or password.")
    if user.status == "suspended":
        raise UnauthorizedError("This account has been suspended.")
    return _issue_tokens(db, user, user_agent=user_agent, ip_address=ip_address)


def refresh_tokens(
    db: Session,
    raw_refresh_token: str,
    user_agent: Optional[str] = None,
    ip_address: Optional[str] = None,
) -> TokenResponse:
    try:
        payload = decode_refresh_token(raw_refresh_token)
        user_id = UUID(payload["sub"])
    except (ValueError, KeyError) as exc:
        raise UnauthorizedError("Invalid or expired refresh token.") from exc

    token_hash = hash_token(raw_refresh_token)
    stored = (
        db.query(RefreshToken)
        .filter(RefreshToken.token_hash == token_hash, RefreshToken.user_id == user_id)
        .first()
    )
    if not stored or stored.revoked_at is not None or stored.expires_at < datetime.now(timezone.utc):
        raise UnauthorizedError("Refresh token has been revoked or expired.")

    # Rotate token
    stored.revoked_at = datetime.now(timezone.utc)
    user = db.query(User).options(joinedload(User.roles)).filter(User.id == user_id).first()
    if not user:
        raise NotFoundError("Account not found.")
    return _issue_tokens(db, user, user_agent=user_agent, ip_address=ip_address)


def logout_user(db: Session, raw_refresh_token: str) -> None:
    token_hash = hash_token(raw_refresh_token)
    stored = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if stored and stored.revoked_at is None:
        stored.revoked_at = datetime.now(timezone.utc)
        db.commit()
