from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, Header, Request, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import ForbiddenError, NotFoundError, UnauthorizedError
from app.core.security import verify_webhook_signature
from app.models.commerce import Order, Payment
from app.models.user import User
from app.schemas.commerce import PaymentCreate, PaymentResponse, PaymentWebhookPayload
from app.services import commerce_service

router = APIRouter(tags=["Payments"])


@router.post("/payments", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
def create_payment_record(
    payload: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return commerce_service.record_payment(db, payload, current_user)


@router.get("/orders/{order_id}/payments", response_model=List[PaymentResponse])
def list_order_payments(
    order_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise NotFoundError("Order not found.")
    if current_user.id not in (order.buyer_id, order.seller_id) and "admin" not in current_user.role_names:
        raise ForbiddenError("Not authorized to view payments for this order.")
    return db.query(Payment).filter(Payment.order_id == order_id).order_by(Payment.created_at.desc()).all()


@router.post("/payments/webhook", response_model=PaymentResponse)
async def payment_webhook(
    request: Request,
    payload: PaymentWebhookPayload,
    x_webhook_signature: str = Header(default=""),
    db: Session = Depends(get_db),
):
    settings = get_settings()
    if not settings.payment_webhook_secret:
        raise UnauthorizedError("Payment webhook secret is not configured.")
    raw_body = await request.body()
    if not verify_webhook_signature(raw_body, x_webhook_signature, settings.payment_webhook_secret):
        raise UnauthorizedError("Invalid webhook signature.")
    return commerce_service.process_payment_webhook(db, payload)
