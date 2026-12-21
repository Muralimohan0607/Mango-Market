from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.commerce import CartItem, Dispute, Order
from app.models.user import User
from app.schemas.commerce import (
    CartItemUpsert,
    CartResponse,
    CheckoutRequest,
    DisputeCreate,
    DisputeResponse,
    OrderResponse,
    OrderStatusUpdate,
)
from app.schemas.common import MessageResponse
from app.services import commerce_service

router = APIRouter(tags=["Cart & Orders"])


# --- Cart ---
@router.get("/cart", response_model=CartResponse)
def get_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return commerce_service.get_cart_response(db, current_user.id)


@router.put("/cart/items", response_model=CartResponse)
def upsert_cart_item(
    payload: CartItemUpsert,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.upsert_cart_item(db, current_user, payload.listing_id, payload.quantity_kg)


@router.delete("/cart/items/{listing_id}", response_model=CartResponse)
def delete_cart_item(
    listing_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.remove_cart_item(db, current_user, listing_id)


@router.delete("/cart", response_model=MessageResponse)
def clear_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    return MessageResponse(message="Cart cleared.")


# --- Checkout ---
@router.post("/checkout", response_model=List[OrderResponse], status_code=status.HTTP_201_CREATED)
def checkout(
    payload: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.checkout_cart(db, current_user, payload)


# --- Orders ---
@router.get("/orders", response_model=List[OrderResponse])
def list_my_orders(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Order).options(joinedload(Order.items))
    if "admin" not in current_user.role_names:
        query = query.filter(or_(Order.buyer_id == current_user.id, Order.seller_id == current_user.id))
    return query.order_by(Order.created_at.desc()).all()


@router.get("/orders/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise NotFoundError("Order not found.")
    if current_user.id not in (order.buyer_id, order.seller_id) and "admin" not in current_user.role_names:
        raise ForbiddenError("Not authorized to view this order.")
    return order


@router.patch("/orders/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: UUID,
    payload: OrderStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.update_order_status(db, order_id, payload, current_user)


@router.post("/orders/{order_id}/cancel", response_model=OrderResponse)
def cancel_order(
    order_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.cancel_order(db, order_id, current_user)


@router.post("/orders/{order_id}/disputes", response_model=DisputeResponse, status_code=status.HTTP_201_CREATED)
def raise_dispute(
    order_id: UUID,
    payload: DisputeCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    payload.order_id = order_id
    return commerce_service.create_dispute(db, payload, current_user)
