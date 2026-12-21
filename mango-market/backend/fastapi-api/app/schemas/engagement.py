from datetime import datetime
from decimal import Decimal
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ConversationCreate(BaseModel):
    listing_id: Optional[UUID] = None
    recipient_id: UUID
    initial_message: Optional[str] = Field(default=None, max_length=2000)


class ConversationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    listing_id: Optional[UUID]
    buyer_id: UUID
    seller_id: UUID
    created_at: datetime


class MessageCreate(BaseModel):
    body: str = Field(min_length=1, max_length=3000)
    attachment_url: Optional[str] = None


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    conversation_id: UUID
    sender_id: UUID
    body: str
    attachment_url: Optional[str]
    read_at: Optional[datetime]
    created_at: datetime


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    message: str
    category: str
    href: Optional[str]
    is_read: bool
    read_at: Optional[datetime]
    created_at: datetime


class NotificationPrefUpdate(BaseModel):
    in_app: Optional[bool] = None
    sms: Optional[bool] = None
    email: Optional[bool] = None
    push: Optional[bool] = None
    quiet_hours: Optional[dict] = None


class NotificationPrefResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: UUID
    in_app: bool
    sms: bool
    email: bool
    push: bool
    quiet_hours: dict


class ShipmentEventCreate(BaseModel):
    event_code: str = Field(min_length=2, max_length=50)
    description: Optional[str] = Field(default=None, max_length=500)
    location_name: Optional[str] = Field(default=None, max_length=200)
    latitude: Optional[Decimal] = Field(default=None, ge=-90, le=90)
    longitude: Optional[Decimal] = Field(default=None, ge=-180, le=180)


class ShipmentEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    shipment_id: UUID
    event_code: str
    description: Optional[str]
    location_name: Optional[str]
    latitude: Optional[Decimal]
    longitude: Optional[Decimal]
    occurred_at: datetime


class ShipmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    order_id: Optional[UUID]
    carrier_name: Optional[str]
    vehicle_number: Optional[str]
    tracking_note: Optional[str]
    tracking_status: str
    estimated_delivery: Optional[datetime]
    delivered_at: Optional[datetime]
    events: List[ShipmentEventResponse] = Field(default_factory=list)


class ShipmentUpdate(BaseModel):
    carrier_name: Optional[str] = Field(default=None, max_length=150)
    vehicle_number: Optional[str] = Field(default=None, max_length=50)
    tracking_status: Optional[str] = Field(default=None, max_length=30)
    tracking_note: Optional[str] = None
    estimated_delivery: Optional[datetime] = None


class PriceAlertCreate(BaseModel):
    variety_id: Optional[UUID] = None
    market_id: Optional[UUID] = None
    target_price: Decimal = Field(gt=0)
    direction: Literal["above", "below"]
    unit: str = Field(default="quintal", max_length=30)


class PriceAlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    variety_id: Optional[UUID]
    market_id: Optional[UUID]
    target_price: Decimal
    direction: str
    unit: str
    is_active: bool
    created_at: datetime


class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    actor_id: Optional[UUID]
    action: str
    entity_type: str
    entity_id: Optional[UUID]
    metadata_: dict
    created_at: datetime
