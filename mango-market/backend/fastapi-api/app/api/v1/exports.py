from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.advanced import ExportDocument, ExportOrder, QualityCertificate
from app.models.user import User
from app.schemas.advanced import (
    ExportDocumentResponse,
    ExportDocumentUpdate,
    ExportOrderCreate,
    ExportOrderResponse,
    QualityCertificateCreate,
    QualityCertificateResponse,
)
from app.services import export_service

router = APIRouter(prefix="/exports", tags=["Export Management & Certificates"])


@router.get("/checklists/{country}")
def country_checklist(country: str):
    return export_service.get_country_checklist(country)


@router.get("/orders", response_model=List[ExportOrderResponse])
def list_export_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(ExportOrder)
    if "admin" not in current_user.role_names:
        query = query.filter(ExportOrder.exporter_id == current_user.id)
    return query.order_by(ExportOrder.created_at.desc()).all()


@router.post("/orders", response_model=ExportOrderResponse, status_code=status.HTTP_201_CREATED)
def create_export_order(
    payload: ExportOrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return export_service.create_export_order(db, payload, current_user)


@router.get("/orders/{export_order_id}/documents", response_model=List[ExportDocumentResponse])
def list_export_documents(
    export_order_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    exp = db.query(ExportOrder).filter(ExportOrder.id == export_order_id).first()
    if not exp:
        raise NotFoundError("Export order not found.")
    if exp.exporter_id != current_user.id and "admin" not in current_user.role_names:
        raise ForbiddenError("Not authorized to view this export order's documents.")
    return (
        db.query(ExportDocument)
        .filter(ExportDocument.export_order_id == export_order_id)
        .order_by(ExportDocument.created_at.asc())
        .all()
    )


@router.patch("/documents/{doc_id}", response_model=ExportDocumentResponse)
def update_export_document(
    doc_id: UUID,
    payload: ExportDocumentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return export_service.update_export_document(db, doc_id, payload, current_user)


@router.get("/certificates", response_model=List[QualityCertificateResponse])
def list_certificates(
    export_order_id: Optional[UUID] = Query(default=None),
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(QualityCertificate)
    if export_order_id:
        query = query.filter(QualityCertificate.export_order_id == export_order_id)
    return query.order_by(QualityCertificate.issued_on.desc()).all()


@router.post("/certificates", response_model=QualityCertificateResponse, status_code=status.HTTP_201_CREATED)
def create_certificate(
    payload: QualityCertificateCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return export_service.create_certificate(db, payload, current_user)
