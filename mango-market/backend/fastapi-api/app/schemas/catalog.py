from datetime import date, datetime
from decimal import Decimal
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

MangoGrade = Literal["Export A+", "Grade A", "Grade B", "Processing"]
ListingStatus = Literal["active", "pending", "paused", "sold_out", "archived"]
MovementType = Literal["restock", "adjustment", "spoilage"]


class CategoryCreate(BaseModel):
    slug: str = Field(min_length=2, max_length=80)
    name: str = Field(min_length=2, max_length=120)
    description: Optional[str] = None


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    slug: str
    name: str
    description: Optional[str]
    is_active: bool


class VarietyCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    slug: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = None
    origin_state: Optional[str] = Field(default=None, max_length=100)
    season_window: Optional[str] = Field(default=None, max_length=100)
    flavour_profile: Optional[str] = Field(default=None, max_length=255)


class VarietyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: Optional[str]
    description: Optional[str]
    origin_state: Optional[str]
    season_window: Optional[str]
    flavour_profile: Optional[str]
    is_active: bool


class QualityInspectionCreate(BaseModel):
    grade: MangoGrade
    ripeness: str = Field(min_length=2, max_length=30)
    brix_level: Optional[Decimal] = Field(default=None, ge=0, le=40)
    avg_weight_grams: Optional[str] = Field(default=None, max_length=50)
    defects_pct: Decimal = Field(default=Decimal("0"), ge=0, le=100)
    defects: List[str] = Field(default_factory=list)
    notes: Optional[str] = None
    image_urls: List[str] = Field(default_factory=list)


class QualityInspectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    listing_id: UUID
    inspector_id: Optional[UUID]
    grade: Optional[str]
    ripeness: Optional[str]
    brix_level: Optional[Decimal]
    avg_weight_grams: Optional[str]
    defects_pct: Decimal
    defects: list
    notes: Optional[str]
    inspection_status: str
    inspected_at: Optional[datetime]
    created_at: datetime


class InventoryAdjustRequest(BaseModel):
    movement_type: MovementType
    quantity_delta_kg: Decimal = Field(..., description="Positive for restock, positive/negative for adjustment, negative for spoilage")
    note: Optional[str] = Field(default=None, max_length=300)


class InventoryMovementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    listing_id: UUID
    actor_id: Optional[UUID]
    movement_type: str
    quantity_delta_kg: Decimal
    balance_after_kg: Decimal
    reference_order_id: Optional[UUID]
    note: Optional[str]
    created_at: datetime


class ListingCreate(BaseModel):
    variety_id: UUID
    category_id: Optional[UUID] = None
    title: str = Field(min_length=4, max_length=200)
    description: Optional[str] = None
    state: str = Field(min_length=2, max_length=100)
    district: str = Field(min_length=2, max_length=100)
    quantity_kg: Decimal = Field(gt=0)
    min_order_kg: Decimal = Field(default=Decimal("5"), gt=0)
    price_per_kg: Decimal = Field(gt=0)
    original_price_per_kg: Optional[Decimal] = Field(default=None, gt=0)
    grade: MangoGrade = "Grade A"
    packaging: Optional[str] = Field(default=None, max_length=180)
    harvest_date: Optional[date] = None
    available_until: Optional[date] = None
    is_organic: bool = False
    gi_tagged: bool = False
    export_ready: bool = False
    image_urls: List[str] = Field(default_factory=list)


class ListingUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=4, max_length=200)
    description: Optional[str] = None
    price_per_kg: Optional[Decimal] = Field(default=None, gt=0)
    min_order_kg: Optional[Decimal] = Field(default=None, gt=0)
    grade: Optional[MangoGrade] = None
    packaging: Optional[str] = None
    is_organic: Optional[bool] = None
    gi_tagged: Optional[bool] = None
    export_ready: Optional[bool] = None
    status: Optional[ListingStatus] = None


class ListingResponse(BaseModel):
    id: UUID
    farmer_id: UUID
    variety_id: UUID
    variety_name: str
    category_id: Optional[UUID]
    category_name: Optional[str]
    title: str
    description: Optional[str]
    state: Optional[str]
    district: Optional[str]
    quantity_kg: Decimal
    available_quantity_kg: Decimal
    min_order_kg: Decimal
    price_per_kg: Decimal
    original_price_per_kg: Optional[Decimal]
    grade: Optional[str]
    packaging: Optional[str]
    harvest_date: Optional[date]
    available_until: Optional[date]
    is_organic: bool
    gi_tagged: bool
    export_ready: bool
    status: str
    images: List[str]
    created_at: datetime
    updated_at: datetime
