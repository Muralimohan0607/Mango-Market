from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional
from uuid import UUID

from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import AppException, ForbiddenError, NotFoundError
from app.models.catalog import (
    InventoryMovement,
    ListingImage,
    MangoListing,
    MangoVariety,
    ProductCategory,
    QualityInspection,
)
from app.models.engagement import AuditLog
from app.models.user import User
from app.schemas.catalog import (
    InventoryAdjustRequest,
    ListingCreate,
    ListingResponse,
    ListingUpdate,
    QualityInspectionCreate,
)


def serialize_listing(listing: MangoListing) -> ListingResponse:
    return ListingResponse(
        id=listing.id,
        farmer_id=listing.farmer_id,
        variety_id=listing.variety_id,
        variety_name=listing.variety.name if listing.variety else "",
        category_id=listing.category_id,
        category_name=listing.category.name if listing.category else None,
        title=listing.title,
        description=listing.description,
        state=listing.state,
        district=listing.district,
        quantity_kg=listing.quantity_kg,
        available_quantity_kg=listing.available_quantity_kg,
        min_order_kg=listing.min_order_kg,
        price_per_kg=listing.price_per_kg,
        original_price_per_kg=listing.original_price_per_kg,
        grade=listing.grade,
        packaging=listing.packaging,
        harvest_date=listing.harvest_date,
        available_until=listing.available_until,
        is_organic=listing.is_organic,
        gi_tagged=listing.gi_tagged,
        export_ready=listing.export_ready,
        status=listing.status,
        images=[img.image_url for img in listing.images],
        created_at=listing.created_at,
        updated_at=listing.updated_at,
    )


def list_listings(
    db: Session,
    q: Optional[str] = None,
    variety_id: Optional[UUID] = None,
    category_id: Optional[UUID] = None,
    state: Optional[str] = None,
    grade: Optional[str] = None,
    max_price: Optional[Decimal] = None,
    is_organic: Optional[bool] = None,
    gi_tagged: Optional[bool] = None,
    export_ready: Optional[bool] = None,
    status: Optional[str] = "active",
    sort: str = "newest",
    page: int = 1,
    page_size: int = 20,
) -> tuple[List[ListingResponse], int]:
    query = db.query(MangoListing).options(
        joinedload(MangoListing.variety),
        joinedload(MangoListing.category),
        joinedload(MangoListing.images),
    )
    if status:
        query = query.filter(MangoListing.status == status)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                MangoListing.title.ilike(pattern),
                MangoListing.description.ilike(pattern),
                MangoListing.state.ilike(pattern),
                MangoListing.district.ilike(pattern),
            )
        )
    if variety_id:
        query = query.filter(MangoListing.variety_id == variety_id)
    if category_id:
        query = query.filter(MangoListing.category_id == category_id)
    if state:
        query = query.filter(MangoListing.state.ilike(state.strip()))
    if grade:
        query = query.filter(MangoListing.grade == grade)
    if max_price is not None:
        query = query.filter(MangoListing.price_per_kg <= max_price)
    if is_organic is not None:
        query = query.filter(MangoListing.is_organic == is_organic)
    if gi_tagged is not None:
        query = query.filter(MangoListing.gi_tagged == gi_tagged)
    if export_ready is not None:
        query = query.filter(MangoListing.export_ready == export_ready)

    total = query.count()
    if sort == "price_asc":
        query = query.order_by(MangoListing.price_per_kg.asc())
    elif sort == "price_desc":
        query = query.order_by(MangoListing.price_per_kg.desc())
    else:
        query = query.order_by(MangoListing.created_at.desc())

    rows = query.offset((page - 1) * page_size).limit(page_size).all()
    return [serialize_listing(r) for r in rows], total


def get_listing_or_404(db: Session, listing_id: UUID) -> MangoListing:
    listing = (
        db.query(MangoListing)
        .options(
            joinedload(MangoListing.variety),
            joinedload(MangoListing.category),
            joinedload(MangoListing.images),
        )
        .filter(MangoListing.id == listing_id)
        .first()
    )
    if not listing:
        raise NotFoundError("Mango listing not found.")
    return listing


def create_listing(db: Session, payload: ListingCreate, owner: User) -> ListingResponse:
    if not db.query(MangoVariety).filter(MangoVariety.id == payload.variety_id).first():
        raise NotFoundError("Referenced mango variety does not exist.")
    if payload.category_id and not db.query(ProductCategory).filter(ProductCategory.id == payload.category_id).first():
        raise NotFoundError("Referenced product category does not exist.")
    if payload.min_order_kg > payload.quantity_kg:
        raise AppException("min_order_kg cannot exceed total quantity_kg.")

    listing = MangoListing(
        farmer_id=owner.id,
        variety_id=payload.variety_id,
        category_id=payload.category_id,
        title=payload.title.strip(),
        description=payload.description,
        state=payload.state.strip(),
        district=payload.district.strip(),
        quantity_kg=payload.quantity_kg,
        available_quantity_kg=payload.quantity_kg,
        min_order_kg=payload.min_order_kg,
        price_per_kg=payload.price_per_kg,
        original_price_per_kg=payload.original_price_per_kg,
        grade=payload.grade,
        packaging=payload.packaging,
        harvest_date=payload.harvest_date,
        available_until=payload.available_until,
        is_organic=payload.is_organic,
        gi_tagged=payload.gi_tagged,
        export_ready=payload.export_ready,
        status="active",
    )
    db.add(listing)
    db.flush()

    for idx, url in enumerate(payload.image_urls):
        db.add(ListingImage(listing_id=listing.id, image_url=url, sort_order=idx))

    db.add(
        InventoryMovement(
            listing_id=listing.id,
            actor_id=owner.id,
            movement_type="initial",
            quantity_delta_kg=payload.quantity_kg,
            balance_after_kg=payload.quantity_kg,
            note="Initial listing stock",
        )
    )
    db.add(
        AuditLog(
            actor_id=owner.id,
            action="LISTING_CREATED",
            entity_type="mango_listing",
            entity_id=listing.id,
            metadata_={"title": listing.title, "quantity_kg": str(listing.quantity_kg)},
        )
    )
    db.commit()
    return serialize_listing(get_listing_or_404(db, listing.id))


def update_listing(db: Session, listing_id: UUID, payload: ListingUpdate, actor: User) -> ListingResponse:
    listing = get_listing_or_404(db, listing_id)
    if listing.farmer_id != actor.id and "admin" not in actor.role_names:
        raise ForbiddenError("Only the listing owner or an admin can update this listing.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(listing, field, value)
    db.add(
        AuditLog(
            actor_id=actor.id,
            action="LISTING_UPDATED",
            entity_type="mango_listing",
            entity_id=listing.id,
        )
    )
    db.commit()
    return serialize_listing(get_listing_or_404(db, listing.id))


def delete_listing(db: Session, listing_id: UUID, actor: User) -> None:
    listing = get_listing_or_404(db, listing_id)
    if listing.farmer_id != actor.id and "admin" not in actor.role_names:
        raise ForbiddenError("Only the listing owner or an admin can delete this listing.")
    db.add(
        AuditLog(
            actor_id=actor.id,
            action="LISTING_DELETED",
            entity_type="mango_listing",
            entity_id=listing.id,
            metadata_={"title": listing.title},
        )
    )
    db.delete(listing)
    db.commit()


def adjust_inventory(
    db: Session, listing_id: UUID, payload: InventoryAdjustRequest, actor: User
) -> InventoryMovement:
    # Row-level lock prevents race conditions on concurrent stock updates
    listing = (
        db.query(MangoListing)
        .filter(MangoListing.id == listing_id)
        .with_for_update()
        .first()
    )
    if not listing:
        raise NotFoundError("Mango listing not found.")
    if listing.farmer_id != actor.id and "admin" not in actor.role_names:
        raise ForbiddenError("Only the owner or admin can adjust inventory.")

    delta = payload.quantity_delta_kg
    if payload.movement_type == "restock" and delta <= 0:
        raise AppException("Restock quantity_delta_kg must be positive.")
    if payload.movement_type == "spoilage" and delta >= 0:
        raise AppException("Spoilage quantity_delta_kg must be negative.")

    new_available = listing.available_quantity_kg + delta
    if new_available < 0:
        raise AppException("Available quantity cannot drop below zero.")
    listing.available_quantity_kg = new_available
    if new_available > listing.quantity_kg:
        listing.quantity_kg = new_available
    if new_available == 0:
        listing.status = "sold_out"
    elif listing.status == "sold_out" and new_available > 0:
        listing.status = "active"

    movement = InventoryMovement(
        listing_id=listing.id,
        actor_id=actor.id,
        movement_type=payload.movement_type,
        quantity_delta_kg=delta,
        balance_after_kg=new_available,
        note=payload.note,
    )
    db.add(movement)
    db.commit()
    db.refresh(movement)
    return movement


def add_quality_inspection(
    db: Session, listing_id: UUID, payload: QualityInspectionCreate, inspector: User
) -> QualityInspection:
    listing = get_listing_or_404(db, listing_id)
    is_owner = listing.farmer_id == inspector.id
    allowed_roles = {"inspector", "admin"}
    if not is_owner and not set(inspector.role_names).intersection(allowed_roles):
        raise ForbiddenError("Only an inspector, listing owner, or admin can submit inspections.")

    inspection = QualityInspection(
        listing_id=listing.id,
        inspector_id=inspector.id,
        grade=payload.grade,
        ripeness=payload.ripeness,
        brix_level=payload.brix_level,
        avg_weight_grams=payload.avg_weight_grams,
        defects_pct=payload.defects_pct,
        defects=payload.defects,
        notes=payload.notes,
        image_urls=payload.image_urls,
        inspection_status="verified" if set(inspector.role_names).intersection(allowed_roles) else "pending",
        inspected_at=datetime.now(timezone.utc),
    )
    db.add(inspection)
    db.commit()
    db.refresh(inspection)
    return inspection
