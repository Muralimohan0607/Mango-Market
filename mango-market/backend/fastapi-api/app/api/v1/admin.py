from datetime import datetime, timezone
from typing import List, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_roles
from app.core.exceptions import NotFoundError
from app.models.catalog import MangoListing
from app.models.commerce import Dispute, Order
from app.models.engagement import AuditLog
from app.models.user import FarmerProfile, User
from app.schemas.commerce import DisputeResolve, DisputeResponse
from app.schemas.common import MessageResponse
from app.schemas.engagement import AuditLogResponse

router = APIRouter(prefix="/admin", tags=["Admin Moderation"])


@router.get("/overview")
def admin_overview(
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    gmv = (
        db.query(func.coalesce(func.sum(Order.total_amount), 0))
        .filter(Order.status != "cancelled")
        .scalar()
    )
    return {
        "total_users": db.query(User).count(),
        "total_listings": db.query(MangoListing).count(),
        "active_listings": db.query(MangoListing).filter(MangoListing.status == "active").count(),
        "pending_kyc": db.query(FarmerProfile).filter(FarmerProfile.verification_status == "pending").count(),
        "open_disputes": db.query(Dispute).filter(Dispute.status != "resolved").count(),
        "total_orders": db.query(Order).count(),
        "gmv_inr": float(gmv),
    }


@router.patch("/sellers/{seller_id}/verify", response_model=MessageResponse)
def verify_seller(
    seller_id: UUID,
    verification_status: Literal["verified", "pending", "rejected"] = Query(...),
    admin: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    fp = db.query(FarmerProfile).filter(FarmerProfile.user_id == seller_id).first()
    if not fp:
        raise NotFoundError("Seller profile not found.")
    fp.verification_status = verification_status
    db.add(
        AuditLog(
            actor_id=admin.id,
            action="SELLER_KYC_MODERATED",
            entity_type="farmer_profile",
            entity_id=seller_id,
            metadata_={"status": verification_status},
        )
    )
    db.commit()
    return MessageResponse(message=f"Seller verification set to {verification_status}.")


@router.get("/disputes", response_model=List[DisputeResponse])
def list_disputes(
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return db.query(Dispute).order_by(Dispute.created_at.desc()).all()


@router.patch("/disputes/{dispute_id}/resolve", response_model=DisputeResponse)
def resolve_dispute(
    dispute_id: UUID,
    payload: DisputeResolve,
    admin: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    dispute = db.query(Dispute).filter(Dispute.id == dispute_id).first()
    if not dispute:
        raise NotFoundError("Dispute not found.")
    dispute.status = "resolved"
    dispute.resolution = payload.resolution.strip()
    dispute.resolved_by = admin.id
    dispute.resolved_at = datetime.now(timezone.utc)
    db.add(
        AuditLog(
            actor_id=admin.id,
            action="DISPUTE_RESOLVED",
            entity_type="dispute",
            entity_id=dispute.id,
            metadata_={"resolution": dispute.resolution},
        )
    )
    db.commit()
    db.refresh(dispute)
    return dispute


@router.get("/audit-logs", response_model=List[AuditLogResponse])
def list_audit_logs(
    limit: int = Query(default=100, ge=1, le=500),
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
