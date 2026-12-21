import random
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import List
from uuid import UUID

from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import AppException, ConflictError, ForbiddenError, NotFoundError
from app.models.catalog import InventoryMovement, MangoListing
from app.models.commerce import (
    CartItem,
    Dispute,
    ListingBid,
    ListingReview,
    Order,
    OrderItem,
    Payment,
)
from app.models.engagement import AuditLog, Notification
from app.models.logistics import Shipment, ShipmentEvent
from app.models.user import User
from app.schemas.commerce import (
    BidCreate,
    CartItemResponse,
    CartResponse,
    CheckoutRequest,
    DisputeCreate,
    OrderStatusUpdate,
    PaymentCreate,
    PaymentWebhookPayload,
    ReviewCreate,
)


def get_cart_response(db: Session, user_id: UUID) -> CartResponse:
    rows = db.query(CartItem).filter(CartItem.user_id == user_id).all()
    items: List[CartItemResponse] = []
    subtotal = Decimal("0")
    for row in rows:
        listing = (
            db.query(MangoListing)
            .options(joinedload(MangoListing.variety), joinedload(MangoListing.images))
            .filter(MangoListing.id == row.listing_id)
            .first()
        )
        if not listing:
            continue
        line_total = (listing.price_per_kg * row.quantity_kg).quantize(Decimal("0.01"))
        subtotal += line_total
        items.append(
            CartItemResponse(
                id=row.id,
                listing_id=listing.id,
                title=listing.title,
                variety_name=listing.variety.name if listing.variety else "",
                seller_id=listing.farmer_id,
                price_per_kg=listing.price_per_kg,
                quantity_kg=row.quantity_kg,
                available_quantity_kg=listing.available_quantity_kg,
                min_order_kg=listing.min_order_kg,
                line_total=line_total,
                image_url=listing.images[0].image_url if listing.images else None,
            )
        )
    return CartResponse(items=items, subtotal=subtotal)


def upsert_cart_item(db: Session, user: User, listing_id: UUID, quantity_kg: Decimal) -> CartResponse:
    listing = db.query(MangoListing).filter(MangoListing.id == listing_id).first()
    if not listing or listing.status != "active":
        raise NotFoundError("Active mango listing not found.")
    if quantity_kg < listing.min_order_kg:
        raise AppException(f"Minimum order quantity is {listing.min_order_kg} kg.")
    if quantity_kg > listing.available_quantity_kg:
        raise AppException(f"Only {listing.available_quantity_kg} kg available in stock.")

    existing = (
        db.query(CartItem)
        .filter(CartItem.user_id == user.id, CartItem.listing_id == listing_id)
        .first()
    )
    if existing:
        existing.quantity_kg = quantity_kg
    else:
        db.add(CartItem(user_id=user.id, listing_id=listing_id, quantity_kg=quantity_kg))
    db.commit()
    return get_cart_response(db, user.id)


def remove_cart_item(db: Session, user: User, listing_id: UUID) -> CartResponse:
    db.query(CartItem).filter(CartItem.user_id == user.id, CartItem.listing_id == listing_id).delete()
    db.commit()
    return get_cart_response(db, user.id)


def checkout_cart(db: Session, user: User, payload: CheckoutRequest) -> List[Order]:
    """Transactional multi-seller checkout with row-level SELECT FOR UPDATE locking."""
    cart_rows = db.query(CartItem).filter(CartItem.user_id == user.id).all()
    if not cart_rows:
        raise AppException("Your cart is empty.")

    grouped = defaultdict(list)
    promo_ok = (payload.promo_code or "").strip().upper() == "MANGO10"

    # Lock listings in deterministic order to avoid deadlocks
    listing_ids = sorted([c.listing_id for c in cart_rows], key=str)
    locked_listings = {
        l.id: l
        for l in db.query(MangoListing)
        .filter(MangoListing.id.in_(listing_ids))
        .order_by(MangoListing.id)
        .with_for_update()
        .all()
    }

    for row in cart_rows:
        listing = locked_listings.get(row.listing_id)
        if not listing or listing.status != "active":
            raise AppException("One or more items in your cart are no longer available.")
        if row.quantity_kg < listing.min_order_kg:
            raise AppException(f"Item '{listing.title}' requires at least {listing.min_order_kg} kg.")
        if row.quantity_kg > listing.available_quantity_kg:
            raise ConflictError(
                f"Insufficient stock for '{listing.title}': only {listing.available_quantity_kg} kg remaining."
            )
        grouped[listing.farmer_id].append((listing, row.quantity_kg))

    created_orders: List[Order] = []
    for idx, (seller_id, items) in enumerate(grouped.items(), start=1):
        subtotal = sum((l.price_per_kg * qty for l, qty in items), Decimal("0")).quantize(Decimal("0.01"))
        shipping_fee = Decimal("0") if subtotal >= Decimal("10000") else Decimal("350")
        discount = (subtotal * Decimal("0.10")).quantize(Decimal("0.01")) if promo_ok else Decimal("0")
        total = max(Decimal("0"), subtotal + shipping_fee - discount)

        order_number = f"MM-{datetime.now(timezone.utc).year}-{random.randint(1000, 9999)}-{idx}"
        order = Order(
            order_number=order_number,
            buyer_id=user.id,
            seller_id=seller_id,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            discount_amount=discount,
            total_amount=total,
            currency="INR",
            status="pending",
            payment_method=payload.payment_method,
            payment_status="pending",
            shipping_address=payload.shipping_address,
            notes=payload.notes,
        )
        db.add(order)
        db.flush()

        for listing, qty in items:
            line_total = (listing.price_per_kg * qty).quantize(Decimal("0.01"))
            db.add(
                OrderItem(
                    order_id=order.id,
                    listing_id=listing.id,
                    quantity_kg=qty,
                    unit_price=listing.price_per_kg,
                    line_total=line_total,
                )
            )
            listing.available_quantity_kg -= qty
            if listing.available_quantity_kg == 0:
                listing.status = "sold_out"
            db.add(
                InventoryMovement(
                    listing_id=listing.id,
                    actor_id=user.id,
                    movement_type="reservation",
                    quantity_delta_kg=-qty,
                    balance_after_kg=listing.available_quantity_kg,
                    reference_order_id=order.id,
                    note=f"Reserved for order {order_number}",
                )
            )

        # Create initial shipment milestone record
        shipment = Shipment(
            order_id=order.id,
            tracking_status="pending",
            tracking_note="Awaiting seller confirmation. Live GPS requires a contracted provider.",
            estimated_delivery=datetime.now(timezone.utc) + timedelta(days=4),
        )
        db.add(shipment)
        db.flush()
        db.add(
            ShipmentEvent(
                shipment_id=shipment.id,
                event_code="ORDER_PLACED",
                description=f"Order {order_number} placed and stock reserved.",
                created_by=user.id,
            )
        )

        # Notify both buyer & seller
        db.add(
            Notification(
                user_id=seller_id,
                title=f"New order {order_number}",
                message=f"You received a new order worth ₹{total}. Please confirm.",
                category="order",
                href=f"/orders/{order.id}",
            )
        )
        db.add(
            Notification(
                user_id=user.id,
                title=f"Order {order_number} placed",
                message=f"Stock reserved for ₹{total}. Complete payment to confirm dispatch.",
                category="order",
                href=f"/orders/{order.id}",
            )
        )
        db.add(
            AuditLog(
                actor_id=user.id,
                action="ORDER_CREATED",
                entity_type="order",
                entity_id=order.id,
                metadata_={"order_number": order_number, "total": str(total)},
            )
        )
        created_orders.append(order)

    # Clear cart
    db.query(CartItem).filter(CartItem.user_id == user.id).delete()
    db.commit()
    return [
        db.query(Order).options(joinedload(Order.items)).filter(Order.id == o.id).one()
        for o in created_orders
    ]


def update_order_status(
    db: Session, order_id: UUID, payload: OrderStatusUpdate, actor: User
) -> Order:
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise NotFoundError("Order not found.")
    if order.seller_id != actor.id and "admin" not in actor.role_names:
        raise ForbiddenError("Only the seller or admin can update fulfilment status.")
    if order.status == "cancelled":
        raise AppException("Cancelled orders cannot be updated.")

    order.status = payload.status
    shipment = db.query(Shipment).filter(Shipment.order_id == order.id).first()
    if shipment:
        shipment.tracking_status = payload.status
        if payload.status == "delivered":
            shipment.delivered_at = datetime.now(timezone.utc)
        db.add(
            ShipmentEvent(
                shipment_id=shipment.id,
                event_code=payload.status.upper(),
                description=payload.note or f"Order marked as {payload.status}.",
                location_name=payload.location_name,
                created_by=actor.id,
            )
        )

    db.add(
        Notification(
            user_id=order.buyer_id,
            title=f"{order.order_number}: {payload.status.replace('_', ' ').title()}",
            message=payload.note or f"Your order status changed to {payload.status}.",
            category="order",
            href=f"/orders/{order.id}",
        )
    )
    db.add(
        AuditLog(
            actor_id=actor.id,
            action="ORDER_STATUS_UPDATED",
            entity_type="order",
            entity_id=order.id,
            metadata_={"status": payload.status},
        )
    )
    db.commit()
    db.refresh(order)
    return order


def cancel_order(db: Session, order_id: UUID, actor: User) -> Order:
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise NotFoundError("Order not found.")
    if actor.id not in (order.buyer_id, order.seller_id) and "admin" not in actor.role_names:
        raise ForbiddenError("Not authorized to cancel this order.")
    if order.status != "pending":
        raise AppException("Only pending orders can be cancelled.")

    order.status = "cancelled"
    for item in order.items:
        listing = (
            db.query(MangoListing).filter(MangoListing.id == item.listing_id).with_for_update().first()
        )
        if listing:
            listing.available_quantity_kg = min(
                listing.quantity_kg, listing.available_quantity_kg + item.quantity_kg
            )
            if listing.status == "sold_out":
                listing.status = "active"
            db.add(
                InventoryMovement(
                    listing_id=listing.id,
                    actor_id=actor.id,
                    movement_type="release",
                    quantity_delta_kg=item.quantity_kg,
                    balance_after_kg=listing.available_quantity_kg,
                    reference_order_id=order.id,
                    note=f"Released from cancelled order {order.order_number}",
                )
            )
    db.commit()
    db.refresh(order)
    return order


def record_payment(db: Session, payload: PaymentCreate, actor: User) -> Payment:
    # Idempotency check prevents duplicate payment rows
    existing = db.query(Payment).filter(Payment.idempotency_key == payload.idempotency_key).first()
    if existing:
        return existing

    order = db.query(Order).filter(Order.id == payload.order_id).first()
    if not order:
        raise NotFoundError("Order not found.")
    if order.buyer_id != actor.id and "admin" not in actor.role_names:
        raise ForbiddenError("Only the buyer or admin can initiate payment for this order.")

    payment = Payment(
        order_id=order.id,
        amount=order.total_amount,  # NEVER trust client-supplied amount
        currency=order.currency,
        provider=payload.provider,
        gateway_reference=payload.gateway_reference,
        idempotency_key=payload.idempotency_key,
        payment_status="pending",
        metadata_=payload.metadata,
    )
    db.add(payment)
    db.add(
        AuditLog(
            actor_id=actor.id,
            action="PAYMENT_INITIATED",
            entity_type="payment",
            entity_id=order.id,
            metadata_={"provider": payload.provider, "amount": str(order.total_amount)},
        )
    )
    db.commit()
    db.refresh(payment)
    return payment


def process_payment_webhook(db: Session, payload: PaymentWebhookPayload) -> Payment:
    # Duplicate webhook protection
    if db.query(Payment).filter(Payment.webhook_event_id == payload.event_id).first():
        existing = db.query(Payment).filter(Payment.id == payload.payment_id).first()
        if existing:
            return existing

    payment = db.query(Payment).filter(Payment.id == payload.payment_id).with_for_update().first()
    if not payment:
        raise NotFoundError("Payment record not found.")

    payment.webhook_event_id = payload.event_id
    payment.payment_status = payload.status
    if payload.gateway_reference:
        payment.gateway_reference = payload.gateway_reference
    if payload.status == "paid":
        payment.paid_at = datetime.now(timezone.utc)

    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if order:
        order.payment_status = payload.status

    db.add(
        AuditLog(
            action="PAYMENT_WEBHOOK_PROCESSED",
            entity_type="payment",
            entity_id=payment.id,
            metadata_={"event_id": payload.event_id, "status": payload.status},
        )
    )
    db.commit()
    db.refresh(payment)
    return payment


def create_bid(db: Session, payload: BidCreate, buyer: User) -> ListingBid:
    listing = db.query(MangoListing).filter(MangoListing.id == payload.listing_id).first()
    if not listing or listing.status != "active":
        raise NotFoundError("Active listing not found.")
    if listing.farmer_id == buyer.id:
        raise AppException("You cannot bid on your own listing.")

    bid = ListingBid(
        listing_id=listing.id,
        buyer_id=buyer.id,
        quantity_kg=payload.quantity_kg,
        offered_price_per_kg=payload.offered_price_per_kg,
        is_bulk_negotiation=payload.quantity_kg >= 100,
        status="pending",
        expires_at=datetime.now(timezone.utc) + timedelta(hours=payload.expires_in_hours),
    )
    db.add(bid)
    db.flush()
    from app.services.bidding_service import record_bid_event
    record_bid_event(
        db,
        bid,
        buyer.id,
        "placed",
        price_per_kg=payload.offered_price_per_kg,
        quantity_kg=payload.quantity_kg,
        note="Initial bid submitted.",
    )
    db.add(
        Notification(
            user_id=listing.farmer_id,
            title="New bulk bid received",
            message=f"{buyer.full_name} offered ₹{payload.offered_price_per_kg}/kg for {payload.quantity_kg} kg.",
            category="bid",
            href="/dashboard/farmer",
        )
    )
    db.commit()
    db.refresh(bid)
    return bid


def add_review(db: Session, listing_id: UUID, payload: ReviewCreate, reviewer: User) -> ListingReview:
    listing = db.query(MangoListing).filter(MangoListing.id == listing_id).first()
    if not listing:
        raise NotFoundError("Listing not found.")

    review = ListingReview(
        listing_id=listing.id,
        reviewer_id=reviewer.id,
        seller_id=listing.farmer_id,
        order_id=payload.order_id,
        rating=payload.rating,
        review=payload.review,
        moderation_status="approved",
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


def create_dispute(db: Session, payload: DisputeCreate, actor: User) -> Dispute:
    order = db.query(Order).filter(Order.id == payload.order_id).first()
    if not order:
        raise NotFoundError("Order not found.")
    if actor.id not in (order.buyer_id, order.seller_id) and "admin" not in actor.role_names:
        raise ForbiddenError("Only order participants can open a dispute.")

    dispute = Dispute(
        order_id=order.id,
        raised_by=actor.id,
        reason=payload.reason,
        description=payload.description,
        evidence_urls=payload.evidence_urls,
        status="open",
    )
    db.add(dispute)
    db.add(
        AuditLog(
            actor_id=actor.id,
            action="DISPUTE_OPENED",
            entity_type="order",
            entity_id=order.id,
            metadata_={"reason": payload.reason},
        )
    )
    db.commit()
    db.refresh(dispute)
    return dispute
