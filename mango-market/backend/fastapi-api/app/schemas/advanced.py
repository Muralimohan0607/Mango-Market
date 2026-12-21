from datetime import date, datetime
from decimal import Decimal
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


# --- Smart Bidding ---
class BidCounterRequest(BaseModel):
    counter_price_per_kg: Decimal = Field(gt=0)
    note: Optional[str] = Field(default=None, max_length=500)
    extend_hours: int = Field(default=48, ge=1, le=336)


class BidEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    bid_id: UUID
    actor_id: Optional[UUID]
    action: str
    price_per_kg: Optional[Decimal]
    quantity_kg: Optional[Decimal]
    note: Optional[str]
    created_at: datetime


# --- AI Features ---
class AIDescriptionRequest(BaseModel):
    variety: str = Field(min_length=2, max_length=80)
    state: str = Field(min_length=2, max_length=80)
    district: str = Field(min_length=2, max_length=80)
    grade: str = Field(default="Grade A")
    packaging: str = Field(default="10 kg ventilated export carton")
    is_organic: bool = False
    gi_tagged: bool = False
    export_ready: bool = False
    brix_level: Optional[str] = None
    tone: Literal["professional", "retail", "export"] = "professional"


class AIAssessmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    listing_id: Optional[UUID]
    filename: str
    engine_mode: str
    predicted_grade: Optional[str]
    predicted_ripeness: Optional[str]
    confidence: Optional[Decimal]
    color_metrics: dict
    notes: Optional[str]
    disclaimer: str
    created_at: datetime


# --- Logistics, GPS & Cold Storage ---
class StorageFacilityCreate(BaseModel):
    name: str = Field(min_length=3, max_length=180)
    facility_type: Literal["cold_storage", "packhouse", "ripening_chamber"] = "cold_storage"
    address: str = Field(min_length=5, max_length=400)
    state: str = Field(min_length=2, max_length=100)
    district: str = Field(min_length=2, max_length=100)
    capacity_kg: Decimal = Field(gt=0)
    rate_per_kg_per_day: Decimal = Field(default=Decimal("0.50"), ge=0)
    min_temp_c: Optional[Decimal] = None
    max_temp_c: Optional[Decimal] = None
    temperature_controlled: bool = True
    certifications: List[str] = Field(default_factory=list)
    contact_phone: Optional[str] = Field(default=None, max_length=20)


class StorageFacilityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    owner_id: UUID
    name: str
    facility_type: str
    address: str
    state: Optional[str]
    district: Optional[str]
    capacity_kg: Decimal
    available_capacity_kg: Decimal
    rate_per_kg_per_day: Decimal
    min_temp_c: Optional[Decimal]
    max_temp_c: Optional[Decimal]
    temperature_controlled: bool
    certifications: list
    contact_phone: Optional[str]
    status: str


class StorageBookingCreate(BaseModel):
    facility_id: UUID
    quantity_kg: Decimal = Field(gt=0)
    start_date: date
    end_date: date
    purpose: str = Field(default="Pre-cooling & storage", max_length=80)
    notes: Optional[str] = Field(default=None, max_length=500)


class StorageBookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    facility_id: UUID
    user_id: UUID
    quantity_kg: Decimal
    start_date: date
    end_date: date
    quoted_amount: Optional[Decimal]
    purpose: Optional[str]
    notes: Optional[str]
    status: str
    created_at: datetime


class GPSUpdateCreate(BaseModel):
    latitude: Decimal = Field(ge=-90, le=90)
    longitude: Decimal = Field(ge=-180, le=180)
    status: str = Field(default="in_transit", max_length=50)
    provider: str = Field(default="manual_device_update", max_length=80)
    accuracy_meters: Optional[Decimal] = Field(default=None, ge=0)
    speed_kmh: Optional[Decimal] = Field(default=None, ge=0)
    temperature_c: Optional[Decimal] = None
    consent_confirmed: bool = Field(..., description="Driver/transporter location sharing consent is mandatory.")


class GPSUpdateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    shipment_id: UUID
    latitude: Optional[Decimal]
    longitude: Optional[Decimal]
    status: Optional[str]
    provider: str
    accuracy_meters: Optional[Decimal]
    speed_kmh: Optional[Decimal]
    temperature_c: Optional[Decimal]
    consent_confirmed: bool
    recorded_at: datetime


# --- Export Management ---
class ExportOrderCreate(BaseModel):
    order_id: Optional[UUID] = None
    buyer_company: str = Field(min_length=2, max_length=200)
    destination_country: str = Field(min_length=2, max_length=100)
    destination_port: Optional[str] = Field(default=None, max_length=120)
    variety: str = Field(min_length=2, max_length=100)
    quantity_kg: Decimal = Field(gt=0)
    incoterms: Literal["FOB", "CIF", "EXW", "DDP", "FCA"] = "FOB"
    hs_code: str = Field(default="08045020", max_length=20)
    declared_value_usd: Optional[Decimal] = Field(default=None, ge=0)
    transport_mode: Literal["air", "sea"] = "air"
    notes: Optional[str] = None


class ExportDocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    export_order_id: UUID
    document_type: str
    title: str
    required: bool
    status: str
    reference_number: Optional[str]
    file_url: Optional[str]
    reviewer_note: Optional[str]
    updated_at: datetime


class ExportDocumentUpdate(BaseModel):
    status: Literal["missing", "uploaded", "under_review", "verified", "rejected"]
    reference_number: Optional[str] = Field(default=None, max_length=100)
    file_url: Optional[str] = None
    reviewer_note: Optional[str] = None


class ExportOrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    export_number: str
    order_id: Optional[UUID]
    exporter_id: UUID
    buyer_company: str
    destination_country: str
    destination_port: Optional[str]
    variety: str
    quantity_kg: Decimal
    incoterms: str
    hs_code: str
    declared_value_usd: Optional[Decimal]
    transport_mode: str
    status: str
    notes: Optional[str]
    created_at: datetime


class QualityCertificateCreate(BaseModel):
    export_order_id: Optional[UUID] = None
    listing_id: Optional[UUID] = None
    certificate_type: str = Field(min_length=2, max_length=80)
    certificate_number: str = Field(min_length=2, max_length=100)
    issuing_authority: str = Field(min_length=2, max_length=160)
    issued_on: date
    valid_until: Optional[date] = None
    document_url: Optional[str] = None
    notes: Optional[str] = None


class QualityCertificateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    export_order_id: Optional[UUID]
    listing_id: Optional[UUID]
    certificate_type: str
    certificate_number: str
    issuing_authority: str
    issued_on: date
    valid_until: Optional[date]
    status: str
    document_url: Optional[str]
    notes: Optional[str]
    created_at: datetime
