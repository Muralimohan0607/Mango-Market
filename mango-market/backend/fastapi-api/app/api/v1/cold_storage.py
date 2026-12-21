from decimal import Decimal
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import AppException, ConflictError, NotFoundError
from app.models.advanced import ShipmentTrackingPoint, StorageBooking, StorageFacility
from app.models.logistics import Shipment, Transporter
from app.models.user import User
from app.schemas.advanced import (
    GPSUpdateCreate,
    GPSUpdateResponse,
    StorageBookingCreate,
    StorageBookingResponse,
    StorageFacilityCreate,
    StorageFacilityResponse,
)

router = APIRouter(tags=["Cold Storage, Transporters & GPS"])


# --- Storage Facilities & Bookings ---
@router.get("/storage-facilities", response_model=List[StorageFacilityResponse])
def list_storage_facilities(
    state: Optional[str] = Query(default=None),
    facility_type: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(StorageFacility)
    if state:
        query = query.filter(StorageFacility.state.ilike(state.strip()))
    if facility_type:
        query = query.filter(StorageFacility.facility_type == facility_type)
    return query.order_by(StorageFacility.name).all()


@router.post("/storage-facilities", response_model=StorageFacilityResponse, status_code=status.HTTP_201_CREATED)
def create_storage_facility(
    payload: StorageFacilityCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    facility = StorageFacility(
        owner_id=current_user.id,
        name=payload.name.strip(),
        facility_type=payload.facility_type,
        address=payload.address.strip(),
        state=payload.state.strip(),
        district=payload.district.strip(),
        capacity_kg=payload.capacity_kg,
        available_capacity_kg=payload.capacity_kg,
        rate_per_kg_per_day=payload.rate_per_kg_per_day,
        min_temp_c=payload.min_temp_c,
        max_temp_c=payload.max_temp_c,
        temperature_controlled=payload.temperature_controlled,
        certifications=payload.certifications,
        contact_phone=payload.contact_phone,
        status="active",
    )
    db.add(facility)
    db.commit()
    db.refresh(facility)
    return facility


@router.get("/storage-bookings", response_model=List[StorageBookingResponse])
def list_my_storage_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(StorageBooking)
        .filter(StorageBooking.user_id == current_user.id)
        .order_by(StorageBooking.created_at.desc())
        .all()
    )


@router.post("/storage-bookings", response_model=StorageBookingResponse, status_code=status.HTTP_201_CREATED)
def create_storage_booking(
    payload: StorageBookingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.end_date < payload.start_date:
        raise AppException("end_date must be on or after start_date.")

    # Row-level lock prevents double-booking storage capacity
    facility = (
        db.query(StorageFacility)
        .filter(StorageFacility.id == payload.facility_id)
        .with_for_update()
        .first()
    )
    if not facility:
        raise NotFoundError("Storage facility not found.")
    if payload.quantity_kg > facility.available_capacity_kg:
        raise ConflictError(
            f"Only {facility.available_capacity_kg} kg capacity available at {facility.name}."
        )

    days = max(1, (payload.end_date - payload.start_date).days + 1)
    quoted = (payload.quantity_kg * facility.rate_per_kg_per_day * Decimal(days)).quantize(Decimal("0.01"))
    facility.available_capacity_kg -= payload.quantity_kg

    booking = StorageBooking(
        facility_id=facility.id,
        user_id=current_user.id,
        quantity_kg=payload.quantity_kg,
        start_date=payload.start_date,
        end_date=payload.end_date,
        quoted_amount=quoted,
        purpose=payload.purpose,
        notes=payload.notes,
        status="confirmed",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


# --- Transporters ---
@router.get("/transporters")
def list_transporters(db: Session = Depends(get_db)):
    rows = db.query(Transporter).all()
    return {
        "gps_integration_status": "configured" if get_settings().gps_api_key else "not_configured",
        "items": [
            {
                "user_id": str(t.user_id),
                "company_name": t.company_name,
                "verification_status": t.verification_status,
            }
            for t in rows
        ],
    }


# --- Consent-Gated GPS Telemetry Updates ---
@router.get("/shipments/{shipment_id}/gps-updates", response_model=List[GPSUpdateResponse])
def list_gps_updates(
    shipment_id: UUID,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not db.query(Shipment).filter(Shipment.id == shipment_id).first():
        raise NotFoundError("Shipment not found.")
    return (
        db.query(ShipmentTrackingPoint)
        .filter(ShipmentTrackingPoint.shipment_id == shipment_id)
        .order_by(ShipmentTrackingPoint.recorded_at.desc())
        .limit(100)
        .all()
    )


@router.post(
    "/shipments/{shipment_id}/gps-updates",
    response_model=GPSUpdateResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_gps_update(
    shipment_id: UUID,
    payload: GPSUpdateCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.consent_confirmed:
        raise AppException("Driver/device location sharing consent_confirmed must be true.")
    if not db.query(Shipment).filter(Shipment.id == shipment_id).first():
        raise NotFoundError("Shipment not found.")

    point = ShipmentTrackingPoint(
        shipment_id=shipment_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        status=payload.status,
        provider=payload.provider,
        accuracy_meters=payload.accuracy_meters,
        speed_kmh=payload.speed_kmh,
        temperature_c=payload.temperature_c,
        consent_confirmed=payload.consent_confirmed,
        recorded_by=current_user.id,
    )
    db.add(point)
    db.commit()
    db.refresh(point)
    return point
