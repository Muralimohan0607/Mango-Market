from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.catalog import MangoListing
from app.models.commerce import ListingBid, ListingReview
from app.models.engagement import Conversation, Notification, NotificationPreference
from app.models.user import User
from app.schemas.commerce import (
    BidCreate,
    BidResponse,
    BidStatusUpdate,
    ReviewCreate,
    ReviewResponse,
)
from app.schemas.common import MessageResponse
from app.schemas.engagement import (
    ConversationCreate,
    ConversationResponse,
    MessageCreate,
    MessageResponse as ChatMessageResponse,
    NotificationPrefResponse,
    NotificationPrefUpdate,
    NotificationResponse,
)
from app.services import commerce_service, engagement_service

router = APIRouter(tags=["Bids, Reviews, Messaging & Notifications"])


# --- Bids / RFQs ---
@router.get("/bids", response_model=List[BidResponse])
def list_bids(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if "admin" in current_user.role_names:
        return db.query(ListingBid).order_by(ListingBid.created_at.desc()).all()
    my_listing_ids = [
        r.id for r in db.query(MangoListing.id).filter(MangoListing.farmer_id == current_user.id).all()
    ]
    return (
        db.query(ListingBid)
        .filter(or_(ListingBid.buyer_id == current_user.id, ListingBid.listing_id.in_(my_listing_ids)))
        .order_by(ListingBid.created_at.desc())
        .all()
    )


@router.post("/bids", response_model=BidResponse, status_code=status.HTTP_201_CREATED)
def create_bid(
    payload: BidCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.create_bid(db, payload, current_user)


@router.patch("/bids/{bid_id}", response_model=BidResponse)
def update_bid_status(
    bid_id: UUID,
    payload: BidStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    bid = db.query(ListingBid).filter(ListingBid.id == bid_id).first()
    if not bid:
        raise NotFoundError("Bid not found.")
    listing = db.query(MangoListing).filter(MangoListing.id == bid.listing_id).first()
    is_seller = listing and listing.farmer_id == current_user.id
    is_buyer = bid.buyer_id == current_user.id
    if payload.status == "withdrawn" and not is_buyer:
        raise ForbiddenError("Only the buyer can withdraw a bid.")
    if payload.status in ("accepted", "rejected") and not (is_seller or "admin" in current_user.role_names):
        raise ForbiddenError("Only the seller or admin can accept/reject a bid.")
    bid.status = payload.status
    from app.services.bidding_service import record_bid_event
    record_bid_event(
        db,
        bid,
        current_user.id,
        payload.status,
        price_per_kg=bid.counter_price_per_kg or bid.offered_price_per_kg,
        quantity_kg=bid.quantity_kg,
        note=f"Bid marked as {payload.status}.",
    )
    db.commit()
    db.refresh(bid)
    return bid


# --- Reviews & Ratings ---
@router.get("/listings/{listing_id}/reviews", response_model=List[ReviewResponse])
def list_reviews(listing_id: UUID, db: Session = Depends(get_db)):
    return (
        db.query(ListingReview)
        .filter(ListingReview.listing_id == listing_id, ListingReview.moderation_status == "approved")
        .order_by(ListingReview.created_at.desc())
        .all()
    )


@router.post("/listings/{listing_id}/reviews", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(
    listing_id: UUID,
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.add_review(db, listing_id, payload, current_user)


# --- Messaging / Conversations ---
@router.get("/conversations", response_model=List[ConversationResponse])
def list_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Conversation)
        .filter(or_(Conversation.buyer_id == current_user.id, Conversation.seller_id == current_user.id))
        .order_by(Conversation.created_at.desc())
        .all()
    )


@router.post("/conversations", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
def create_conversation(
    payload: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return engagement_service.get_or_create_conversation(db, payload, current_user)


@router.get("/conversations/{conversation_id}/messages", response_model=List[ChatMessageResponse])
def get_messages(
    conversation_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return engagement_service.list_messages(db, conversation_id, current_user)


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=ChatMessageResponse,
    status_code=status.HTTP_201_CREATED,
)
def send_message(
    conversation_id: UUID,
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return engagement_service.send_message(db, conversation_id, payload, current_user)


# --- Notifications ---
@router.get("/notifications", response_model=List[NotificationResponse])
def list_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(100)
        .all()
    )


@router.patch("/notifications/{notification_id}/read", response_model=NotificationResponse)
def read_notification(
    notification_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return engagement_service.mark_notification_read(db, notification_id, current_user)


@router.post("/notifications/read-all", response_model=MessageResponse)
def read_all_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(
        Notification.user_id == current_user.id, Notification.is_read.is_(False)
    ).update({"is_read": True})
    db.commit()
    return MessageResponse(message="All notifications marked as read.")


@router.get("/notification-preferences", response_model=NotificationPrefResponse)
def get_notification_prefs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pref = db.query(NotificationPreference).filter(NotificationPreference.user_id == current_user.id).first()
    if not pref:
        pref = NotificationPreference(user_id=current_user.id)
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return pref


@router.patch("/notification-preferences", response_model=NotificationPrefResponse)
def update_notification_prefs(
    payload: NotificationPrefUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pref = db.query(NotificationPreference).filter(NotificationPreference.user_id == current_user.id).first()
    if not pref:
        pref = NotificationPreference(user_id=current_user.id)
        db.add(pref)
        db.flush()
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(pref, field, value)
    db.commit()
    db.refresh(pref)
    return pref
