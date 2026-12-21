from datetime import datetime, timedelta, timezone
from typing import List
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import AppException, ForbiddenError, NotFoundError
from app.models.advanced import BidEvent
from app.models.catalog import MangoListing
from app.models.commerce import ListingBid
from app.models.engagement import Notification
from app.models.user import User
from app.schemas.advanced import BidCounterRequest


def record_bid_event(
    db: Session,
    bid: ListingBid,
    actor_id: UUID | None,
    action: str,
    price_per_kg=None,
    quantity_kg=None,
    note: str | None = None,
) -> BidEvent:
    ev = BidEvent(
        bid_id=bid.id,
        actor_id=actor_id,
        action=action,
        price_per_kg=price_per_kg,
        quantity_kg=quantity_kg,
        note=note,
    )
    db.add(ev)
    return ev


def counter_bid(db: Session, bid_id: UUID, payload: BidCounterRequest, actor: User) -> ListingBid:
    bid = db.query(ListingBid).filter(ListingBid.id == bid_id).first()
    if not bid:
        raise NotFoundError("Bid not found.")
    listing = db.query(MangoListing).filter(MangoListing.id == bid.listing_id).first()
    if not listing:
        raise NotFoundError("Associated listing not found.")
    if listing.farmer_id != actor.id and "admin" not in actor.role_names:
        raise ForbiddenError("Only the seller or admin can counter this bid.")
    if bid.status not in ("pending", "countered"):
        raise AppException(f"Cannot counter a bid in '{bid.status}' status.")

    bid.counter_price_per_kg = payload.counter_price_per_kg
    bid.status = "countered"
    bid.note = payload.note or bid.note
    bid.expires_at = datetime.now(timezone.utc) + timedelta(hours=payload.extend_hours)

    record_bid_event(
        db,
        bid,
        actor.id,
        "countered",
        price_per_kg=payload.counter_price_per_kg,
        quantity_kg=bid.quantity_kg,
        note=payload.note,
    )
    db.add(
        Notification(
            user_id=bid.buyer_id,
            title="Seller sent a counteroffer",
            message=f"Counteroffer of ₹{payload.counter_price_per_kg}/kg for {bid.quantity_kg} kg.",
            category="bid",
            href="/dashboard/buyer",
        )
    )
    db.commit()
    db.refresh(bid)
    return bid


def get_bid_history(db: Session, bid_id: UUID, actor: User) -> List[BidEvent]:
    bid = db.query(ListingBid).filter(ListingBid.id == bid_id).first()
    if not bid:
        raise NotFoundError("Bid not found.")
    listing = db.query(MangoListing).filter(MangoListing.id == bid.listing_id).first()
    is_seller = listing and listing.farmer_id == actor.id
    if bid.buyer_id != actor.id and not is_seller and "admin" not in actor.role_names:
        raise ForbiddenError("Not authorized to view this bid history.")
    return (
        db.query(BidEvent)
        .filter(BidEvent.bid_id == bid_id)
        .order_by(BidEvent.created_at.asc())
        .all()
    )


def expire_overdue_bids(db: Session) -> int:
    now = datetime.now(timezone.utc)
    overdue = (
        db.query(ListingBid)
        .filter(
            ListingBid.status.in_(["pending", "countered"]),
            ListingBid.expires_at.is_not(None),
            ListingBid.expires_at < now,
        )
        .all()
    )
    for bid in overdue:
        bid.status = "expired"
        record_bid_event(db, bid, None, "expired", price_per_kg=bid.offered_price_per_kg, quantity_kg=bid.quantity_kg, note="Expired automatically after deadline.")
    db.commit()
    return len(overdue)
