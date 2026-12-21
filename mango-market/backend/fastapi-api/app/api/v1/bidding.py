from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user, require_roles
from app.models.catalog import MangoListing
from app.models.user import User
from app.schemas.advanced import BidCounterRequest, BidEventResponse
from app.schemas.commerce import BidResponse
from app.services import bidding_service

router = APIRouter(tags=["Smart Bidding & Comparison"])


@router.post("/bids/{bid_id}/counter", response_model=BidResponse)
def counter_bid(
    bid_id: UUID,
    payload: BidCounterRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return bidding_service.counter_bid(db, bid_id, payload, current_user)


@router.get("/bids/{bid_id}/history", response_model=List[BidEventResponse])
def bid_history(
    bid_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return bidding_service.get_bid_history(db, bid_id, current_user)


@router.post("/bids/expire-overdue")
def expire_overdue_bids(
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    count = bidding_service.expire_overdue_bids(db)
    return {"expired_count": count}


@router.get("/listings/compare")
def compare_listings(
    ids: List[UUID] = Query(..., min_length=1, max_length=4),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(MangoListing)
        .options(joinedload(MangoListing.variety), joinedload(MangoListing.images))
        .filter(MangoListing.id.in_(ids))
        .all()
    )
    return {
        "count": len(rows),
        "items": [
            {
                "id": str(l.id),
                "title": l.title,
                "variety": l.variety.name if l.variety else "",
                "state": l.state,
                "district": l.district,
                "grade": l.grade,
                "price_per_kg": float(l.price_per_kg),
                "available_quantity_kg": float(l.available_quantity_kg),
                "min_order_kg": float(l.min_order_kg),
                "packaging": l.packaging,
                "is_organic": l.is_organic,
                "gi_tagged": l.gi_tagged,
                "export_ready": l.export_ready,
                "status": l.status,
                "image": l.images[0].image_url if l.images else None,
            }
            for l in rows
        ],
    }
