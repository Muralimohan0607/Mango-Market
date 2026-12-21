from datetime import datetime
from decimal import Decimal
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

OrderStatus = Literal["pending", "confirmed", "packed", "dispatched", "in_transit", "delivered", "cancelled"]
BidStatus = Literal["pending", "accepted", "rejected", "withdrawn", "expired"]


class CartItemUpsert(BaseModel):
    listing_id: UUID
    quantity_kg: Decimal = Field(gt=0)


class CartItemResponse(BaseModel):
    id: UUID
    listing_id: UUID
    title: str
    variety_name: str
    seller_id: UUID
    price_per_kg: Decimal
    quantity_kg: Decimal
    available_quantity_kg: Decimal
    min_order_kg: Decimal
    line_total: Decimal
    image_url: Optional[str]


class CartResponse(BaseModel):
    items: List[CartItemResponse]
    subtotal: Decimal


class CheckoutRequest(BaseModel):
    shipping_address: str = Field(min_length=8, max_length=500)
    payment_method: str = Field(default="pending_gateway", max_length=50)
    promo_code: Optional[str] = Field(default=None, max_length=40)
    notes: Optional[str] = Field(default=None, max_length=500)
    idempotency_key: Optional[str] = Field(default=None, max_length=128)


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    listing_id: UUID
    quantity_kg: Decimal
    unit_price: Decimal
    line_total: Decimal


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_number: Optional[str]
    buyer_id: UUID
    seller_id: UUID
    subtotal: Decimal
    shipping_fee: Decimal
    discount_amount: Decimal
    total_amount: Decimal
    currency: str
    status: str
    payment_method: Optional[str]
    payment_status: str
    shipping_address: Optional[str]
    notes: Optional[str]
    items: List[OrderItemResponse]
    created_at: datetime
    updated_at: datetime


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
    location_name: Optional[str] = Field(default=None, max_length=180)
    note: Optional[str] = Field(default=None, max_length=300)


class PaymentCreate(BaseModel):
    order_id: UUID
    provider: str = Field(default="manual_demo", max_length=50)
    gateway_reference: Optional[str] = Field(default=None, max_length=200)
    idempotency_key: str = Field(min_length=8, max_length=128)
    metadata: dict = Field(default_factory=dict)


class PaymentWebhookPayload(BaseModel):
    event_id: str = Field(min_length=4, max_length=128)
    payment_id: UUID
    status: Literal["paid", "failed", "refunded"]
    gateway_reference: Optional[str] = None


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_id: UUID
    amount: Decimal
    currency: str
    provider: str
    gateway_reference: Optional[str]
    payment_status: str
    paid_at: Optional[datetime]
    created_at: datetime


class BidCreate(BaseModel):
    listing_id: UUID
    quantity_kg: Decimal = Field(gt=0)
    offered_price_per_kg: Decimal = Field(gt=0)
    expires_in_hours: int = Field(default=72, ge=1, le=720)


class BidStatusUpdate(BaseModel):
    status: BidStatus


class BidResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    listing_id: UUID
    buyer_id: UUID
    quantity_kg: Decimal
    offered_price_per_kg: Decimal
    status: str
    expires_at: Optional[datetime]
    created_at: datetime


class ReviewCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    review: Optional[str] = Field(default=None, max_length=1500)
    order_id: Optional[UUID] = None


class ReviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    listing_id: UUID
    reviewer_id: UUID
    seller_id: UUID
    rating: int
    review: Optional[str]
    moderation_status: str
    created_at: datetime


class DisputeCreate(BaseModel):
    order_id: UUID
    reason: str = Field(min_length=3, max_length=80)
    description: str = Field(min_length=5, max_length=2000)
    evidence_urls: List[str] = Field(default_factory=list)


class DisputeResolve(BaseModel):
    resolution: str = Field(min_length=3, max_length=1000)


class DisputeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_id: UUID
    raised_by: UUID
    reason: str
    description: str
    status: str
    resolution: Optional[str]
    resolved_by: Optional[UUID]
    created_at: datetime
    resolved_at: Optional[datetime]
