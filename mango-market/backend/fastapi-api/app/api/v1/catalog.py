from decimal import Decimal
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_roles
from app.models.catalog import (
    InventoryMovement,
    MangoVariety,
    ProductCategory,
    QualityInspection,
)
from app.models.commerce import ListingFavorite
from app.models.user import User
from app.schemas.catalog import (
    CategoryCreate,
    CategoryResponse,
    InventoryAdjustRequest,
    InventoryMovementResponse,
    ListingCreate,
    ListingResponse,
    ListingUpdate,
    QualityInspectionCreate,
    QualityInspectionResponse,
    VarietyCreate,
    VarietyResponse,
)
from app.schemas.common import MessageResponse, PaginatedResponse
from app.services import catalog_service

router = APIRouter(tags=["Catalogue, Quality & Inventory"])


# --- Categories ---
@router.get("/categories", response_model=List[CategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    return db.query(ProductCategory).filter(ProductCategory.is_active.is_(True)).order_by(ProductCategory.name).all()


@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    cat = ProductCategory(slug=payload.slug.lower().strip(), name=payload.name.strip(), description=payload.description)
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


# --- Varieties ---
@router.get("/varieties", response_model=List[VarietyResponse])
def list_varieties(db: Session = Depends(get_db)):
    return db.query(MangoVariety).filter(MangoVariety.is_active.is_(True)).order_by(MangoVariety.name).all()


@router.post("/varieties", response_model=VarietyResponse, status_code=status.HTTP_201_CREATED)
def create_variety(
    payload: VarietyCreate,
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    variety = MangoVariety(
        name=payload.name.strip(),
        slug=(payload.slug or payload.name.lower().replace(" ", "-")).strip(),
        description=payload.description,
        origin_state=payload.origin_state,
        season_window=payload.season_window,
        flavour_profile=payload.flavour_profile,
    )
    db.add(variety)
    db.commit()
    db.refresh(variety)
    return variety


# --- Listings ---
@router.get("/listings", response_model=PaginatedResponse[ListingResponse])
def get_listings(
    q: Optional[str] = Query(default=None),
    variety_id: Optional[UUID] = Query(default=None),
    category_id: Optional[UUID] = Query(default=None),
    state: Optional[str] = Query(default=None),
    grade: Optional[str] = Query(default=None),
    max_price: Optional[Decimal] = Query(default=None, gt=0),
    is_organic: Optional[bool] = Query(default=None),
    gi_tagged: Optional[bool] = Query(default=None),
    export_ready: Optional[bool] = Query(default=None),
    status_filter: Optional[str] = Query(default="active", alias="status"),
    sort: str = Query(default="newest"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    items, total = catalog_service.list_listings(
        db,
        q=q,
        variety_id=variety_id,
        category_id=category_id,
        state=state,
        grade=grade,
        max_price=max_price,
        is_organic=is_organic,
        gi_tagged=gi_tagged,
        export_ready=export_ready,
        status=status_filter,
        sort=sort,
        page=page,
        page_size=page_size,
    )
    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/listings/{listing_id}", response_model=ListingResponse)
def get_listing(listing_id: UUID, db: Session = Depends(get_db)):
    return catalog_service.serialize_listing(catalog_service.get_listing_or_404(db, listing_id))


@router.post("/listings", response_model=ListingResponse, status_code=status.HTTP_201_CREATED)
def create_listing(
    payload: ListingCreate,
    current_user: User = Depends(require_roles("farmer", "seller", "wholesaler", "exporter")),
    db: Session = Depends(get_db),
):
    return catalog_service.create_listing(db, payload, current_user)


@router.patch("/listings/{listing_id}", response_model=ListingResponse)
def update_listing(
    listing_id: UUID,
    payload: ListingUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return catalog_service.update_listing(db, listing_id, payload, current_user)


@router.delete("/listings/{listing_id}", response_model=MessageResponse)
def delete_listing(
    listing_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    catalog_service.delete_listing(db, listing_id, current_user)
    return MessageResponse(message="Listing deleted.")


# --- Quality Inspections ---
@router.get("/listings/{listing_id}/quality", response_model=List[QualityInspectionResponse])
def get_quality_inspections(listing_id: UUID, db: Session = Depends(get_db)):
    catalog_service.get_listing_or_404(db, listing_id)
    return (
        db.query(QualityInspection)
        .filter(QualityInspection.listing_id == listing_id)
        .order_by(QualityInspection.created_at.desc())
        .all()
    )


@router.post(
    "/listings/{listing_id}/quality",
    response_model=QualityInspectionResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_quality_inspection(
    listing_id: UUID,
    payload: QualityInspectionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return catalog_service.add_quality_inspection(db, listing_id, payload, current_user)


# --- Inventory Ledger ---
@router.get("/listings/{listing_id}/inventory", response_model=List[InventoryMovementResponse])
def get_inventory_movements(
    listing_id: UUID,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    catalog_service.get_listing_or_404(db, listing_id)
    return (
        db.query(InventoryMovement)
        .filter(InventoryMovement.listing_id == listing_id)
        .order_by(InventoryMovement.created_at.desc())
        .all()
    )


@router.post(
    "/listings/{listing_id}/inventory",
    response_model=InventoryMovementResponse,
    status_code=status.HTTP_201_CREATED,
)
def adjust_inventory(
    listing_id: UUID,
    payload: InventoryAdjustRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return catalog_service.adjust_inventory(db, listing_id, payload, current_user)


# --- Wishlist ---
@router.get("/wishlist", response_model=List[UUID])
def get_wishlist(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(ListingFavorite).filter(ListingFavorite.user_id == current_user.id).all()
    return [r.listing_id for r in rows]


@router.post("/listings/{listing_id}/favorite", response_model=MessageResponse)
def toggle_favorite(
    listing_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    catalog_service.get_listing_or_404(db, listing_id)
    existing = (
        db.query(ListingFavorite)
        .filter(ListingFavorite.user_id == current_user.id, ListingFavorite.listing_id == listing_id)
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        return MessageResponse(message="Removed from wishlist.")
    db.add(ListingFavorite(user_id=current_user.id, listing_id=listing_id))
    db.commit()
    return MessageResponse(message="Added to wishlist.")
