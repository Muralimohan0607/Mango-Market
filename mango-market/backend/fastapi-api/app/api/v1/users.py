from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import NotFoundError
from app.models.catalog import MangoListing
from app.models.user import BuyerProfile, FarmerProfile, User
from app.schemas.auth import ProfileUpdateRequest, SellerProfileResponse, UserResponse
from app.services.auth_service import to_user_response

router = APIRouter(tags=["Users & Profiles"])


def _serialize_seller(db: Session, fp: FarmerProfile) -> SellerProfileResponse:
    listing_count = (
        db.query(MangoListing)
        .filter(MangoListing.farmer_id == fp.user_id, MangoListing.status == "active")
        .count()
    )
    return SellerProfileResponse(
        user_id=fp.user_id,
        name=fp.user.full_name if fp.user else "",
        farm_name=fp.farm_name,
        business_type=fp.business_type,
        state=fp.state,
        district=fp.district,
        bio=fp.bio,
        certifications=fp.certifications or [],
        specialties=fp.specialties or [],
        response_time=fp.response_time,
        acres_or_capacity=fp.acres_or_capacity,
        image_url=fp.image_url,
        since_year=fp.since_year,
        verification_status=fp.verification_status,
        verified=fp.verification_status == "verified",
        listing_count=listing_count,
    )


@router.patch("/users/me", response_model=UserResponse)
def update_my_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.preferred_language is not None:
        current_user.preferred_language = payload.preferred_language

    fp = db.query(FarmerProfile).filter(FarmerProfile.user_id == current_user.id).first()
    if fp:
        if payload.business_name is not None:
            fp.farm_name = payload.business_name
        if payload.state is not None:
            fp.state = payload.state
        if payload.district is not None:
            fp.district = payload.district
        if payload.address is not None:
            fp.address = payload.address
        if payload.bio is not None:
            fp.bio = payload.bio
        if payload.certifications is not None:
            fp.certifications = payload.certifications
        if payload.specialties is not None:
            fp.specialties = payload.specialties

    bp = db.query(BuyerProfile).filter(BuyerProfile.user_id == current_user.id).first()
    if bp:
        if payload.business_name is not None:
            bp.business_name = payload.business_name
        if payload.state is not None:
            bp.state = payload.state
        if payload.district is not None:
            bp.district = payload.district

    db.commit()
    db.refresh(current_user)
    return to_user_response(current_user)


@router.get("/sellers", response_model=List[SellerProfileResponse])
def list_sellers(
    business_type: Optional[str] = Query(default=None),
    state: Optional[str] = Query(default=None),
    verified_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    query = db.query(FarmerProfile).options(joinedload(FarmerProfile.user))
    if business_type:
        query = query.filter(FarmerProfile.business_type == business_type)
    if state:
        query = query.filter(FarmerProfile.state.ilike(state.strip()))
    if verified_only:
        query = query.filter(FarmerProfile.verification_status == "verified")
    return [_serialize_seller(db, fp) for fp in query.all()]


@router.get("/sellers/{seller_id}", response_model=SellerProfileResponse)
def get_seller(seller_id: UUID, db: Session = Depends(get_db)):
    fp = (
        db.query(FarmerProfile)
        .options(joinedload(FarmerProfile.user))
        .filter(FarmerProfile.user_id == seller_id)
        .first()
    )
    if not fp:
        raise NotFoundError("Farmer / seller profile not found.")
    return _serialize_seller(db, fp)
