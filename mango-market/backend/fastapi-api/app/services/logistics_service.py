from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.commerce import Order
from app.models.engagement import Notification
from app.models.logistics import Shipment, ShipmentEvent
from app.models.user import User
from app.schemas.engagement import ShipmentEventCreate, ShipmentUpdate


def get_shipment_with_auth(db: Session, shipment_id: UUID, actor: User) -> Shipment:
    shipment = (
        db.query(Shipment)
        .options(joinedload(Shipment.events))
        .filter(Shipment.id == shipment_id)
        .first()
    )
    if not shipment:
        raise NotFoundError("Shipment not found.")
    if shipment.order_id:
        order = db.query(Order).filter(Order.id == shipment.order_id).first()
        if order and actor.id not in (order.buyer_id, order.seller_id) and "admin" not in actor.role_names:
            raise ForbiddenError("You are not authorized to view this shipment.")
    return shipment


def update_shipment(
    db: Session, shipment_id: UUID, payload: ShipmentUpdate, actor: User
) -> Shipment:
    shipment = get_shipment_with_auth(db, shipment_id, actor)
    if shipment.order_id:
        order = db.query(Order).filter(Order.id == shipment.order_id).first()
        if order and actor.id != order.seller_id and "admin" not in actor.role_names:
            raise ForbiddenError("Only the seller or admin can update shipment details.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(shipment, field, value)
    if payload.tracking_status == "delivered":
        shipment.delivered_at = datetime.now(timezone.utc)
    db.commit()
    return get_shipment_with_auth(db, shipment_id, actor)


def add_shipment_event(
    db: Session, shipment_id: UUID, payload: ShipmentEventCreate, actor: User
) -> ShipmentEvent:
    shipment = get_shipment_with_auth(db, shipment_id, actor)
    order = None
    if shipment.order_id:
        order = db.query(Order).filter(Order.id == shipment.order_id).first()
        if order and actor.id != order.seller_id and "admin" not in actor.role_names:
            raise ForbiddenError("Only the seller or admin can post tracking milestones.")

    event = ShipmentEvent(
        shipment_id=shipment.id,
        event_code=payload.event_code.upper(),
        description=payload.description,
        location_name=payload.location_name,
        latitude=payload.latitude,
        longitude=payload.longitude,
        created_by=actor.id,
    )
    db.add(event)
    if order:
        db.add(
            Notification(
                user_id=order.buyer_id,
                title=f"Shipment update ({order.order_number})",
                message=payload.description or f"New event: {payload.event_code}",
                category="order",
                href=f"/orders/{order.id}",
            )
        )
    db.commit()
    db.refresh(event)
    return event
