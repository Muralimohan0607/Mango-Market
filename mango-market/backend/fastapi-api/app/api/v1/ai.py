from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_optional_user
from app.core.exceptions import AppException
from app.models.user import User
from app.schemas.advanced import AIAssessmentResponse, AIDescriptionRequest
from app.services import ai_service

router = APIRouter(prefix="/ai", tags=["AI Studio & Analytics"])

MAX_IMAGE_BYTES = 8 * 1024 * 1024  # 8 MB
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


@router.get("/status")
def ai_status():
    return ai_service.get_ai_integration_status()


@router.post("/generate-description")
def generate_description(payload: AIDescriptionRequest):
    return ai_service.generate_listing_description(payload)


@router.post("/assess-image", response_model=AIAssessmentResponse)
async def assess_image(
    file: UploadFile = File(...),
    listing_id: Optional[UUID] = Form(default=None),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise AppException("Unsupported file type. Upload JPEG, PNG, or WebP images only.")
    content = await file.read()
    if len(content) == 0 or len(content) > MAX_IMAGE_BYTES:
        raise AppException("Image must be non-empty and under 8 MB.")
    return ai_service.assess_mango_image(
        db=db,
        filename=file.filename or "mango.jpg",
        content_type=file.content_type or "image/jpeg",
        file_bytes=content,
        listing_id=listing_id,
        actor=current_user,
    )


@router.get("/recommendations")
def recommendations(
    listing_id: Optional[UUID] = Query(default=None),
    limit: int = Query(default=6, ge=1, le=20),
    db: Session = Depends(get_db),
):
    return {
        "engine": "database_similarity_scoring",
        "items": ai_service.get_recommendations(db, listing_id=listing_id, limit=limit),
    }


@router.get("/demand-forecast")
def demand_forecast(db: Session = Depends(get_db)):
    return ai_service.get_demand_forecast(db)


@router.get("/price-trends")
def price_trends(db: Session = Depends(get_db)):
    return ai_service.get_price_trends(db)
