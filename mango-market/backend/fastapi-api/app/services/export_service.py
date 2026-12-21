import random
from datetime import datetime, timezone
from typing import Dict, List
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.advanced import ExportDocument, ExportOrder, QualityCertificate
from app.models.engagement import AuditLog
from app.models.user import User
from app.schemas.advanced import ExportDocumentUpdate, ExportOrderCreate, QualityCertificateCreate

COUNTRY_CHECKLISTS: Dict[str, List[Dict]] = {
    "UAE": [
        {"document_type": "commercial_invoice", "title": "Commercial Invoice", "required": True},
        {"document_type": "packing_list", "title": "Packing List", "required": True},
        {"document_type": "phytosanitary_cert", "title": "Phytosanitary Certificate (DPPQS)", "required": True},
        {"document_type": "certificate_of_origin", "title": "Certificate of Origin", "required": True},
        {"document_type": "apeda_packhouse", "title": "APEDA Packhouse Compliance Sheet", "required": False},
    ],
    "EU": [
        {"document_type": "commercial_invoice", "title": "Commercial Invoice", "required": True},
        {"document_type": "packing_list", "title": "Packing List", "required": True},
        {"document_type": "phytosanitary_cert", "title": "Phytosanitary Certificate (Hot Water Treated)", "required": True},
        {"document_type": "mrl_test_report", "title": "Pesticide MRL Lab Report", "required": True},
        {"document_type": "certificate_of_origin", "title": "Certificate of Origin", "required": True},
        {"document_type": "global_gap", "title": "GlobalG.A.P. Certificate", "required": False},
    ],
    "USA": [
        {"document_type": "commercial_invoice", "title": "Commercial Invoice", "required": True},
        {"document_type": "packing_list", "title": "Packing List", "required": True},
        {"document_type": "irradiation_cert", "title": "USDA-APHIS Irradiation Treatment Certificate", "required": True},
        {"document_type": "phytosanitary_cert", "title": "Phytosanitary Certificate", "required": True},
        {"document_type": "fda_prior_notice", "title": "FDA Prior Notice Filing", "required": True},
    ],
    "UK": [
        {"document_type": "commercial_invoice", "title": "Commercial Invoice", "required": True},
        {"document_type": "packing_list", "title": "Packing List", "required": True},
        {"document_type": "phytosanitary_cert", "title": "UK Phytosanitary Certificate (IPAFFS)", "required": True},
        {"document_type": "mrl_test_report", "title": "Residue MRL Test Report", "required": True},
    ],
    "JAPAN": [
        {"document_type": "commercial_invoice", "title": "Commercial Invoice", "required": True},
        {"document_type": "packing_list", "title": "Packing List", "required": True},
        {"document_type": "vht_certificate", "title": "Vapour Heat Treatment (VHT) Certificate", "required": True},
        {"document_type": "phytosanitary_cert", "title": "Phytosanitary Certificate", "required": True},
    ],
}

DEFAULT_CHECKLIST = COUNTRY_CHECKLISTS["UAE"]


def get_country_checklist(country: str) -> Dict:
    key = country.strip().upper()
    docs = COUNTRY_CHECKLISTS.get(key, DEFAULT_CHECKLIST)
    return {
        "country": country,
        "matched_template": key if key in COUNTRY_CHECKLISTS else "GENERAL_DEFAULT",
        "documents": docs,
        "official_notice": (
            "Checklists are informational starters only. Always verify current import rules "
            "with APEDA, DGFT, and the destination country's official plant quarantine authority."
        ),
    }


def create_export_order(db: Session, payload: ExportOrderCreate, actor: User) -> ExportOrder:
    export_number = f"EXP-{datetime.now(timezone.utc).year}-{random.randint(1000, 9999)}"
    exp = ExportOrder(
        export_number=export_number,
        order_id=payload.order_id,
        exporter_id=actor.id,
        buyer_company=payload.buyer_company.strip(),
        destination_country=payload.destination_country.strip(),
        destination_port=payload.destination_port,
        variety=payload.variety,
        quantity_kg=payload.quantity_kg,
        incoterms=payload.incoterms,
        hs_code=payload.hs_code,
        declared_value_usd=payload.declared_value_usd,
        transport_mode=payload.transport_mode,
        status="compliance_review",
        notes=payload.notes,
    )
    db.add(exp)
    db.flush()

    checklist = get_country_checklist(payload.destination_country)["documents"]
    for doc in checklist:
        db.add(
            ExportDocument(
                export_order_id=exp.id,
                document_type=doc["document_type"],
                title=doc["title"],
                required=doc["required"],
                status="missing",
            )
        )

    db.add(
        AuditLog(
            actor_id=actor.id,
            action="EXPORT_ORDER_CREATED",
            entity_type="export_order",
            entity_id=exp.id,
            metadata_={"export_number": export_number, "country": payload.destination_country},
        )
    )
    db.commit()
    db.refresh(exp)
    return exp


def update_export_document(
    db: Session, doc_id: UUID, payload: ExportDocumentUpdate, actor: User
) -> ExportDocument:
    doc = db.query(ExportDocument).filter(ExportDocument.id == doc_id).first()
    if not doc:
        raise NotFoundError("Export document not found.")
    exp = db.query(ExportOrder).filter(ExportOrder.id == doc.export_order_id).first()
    if exp and exp.exporter_id != actor.id and "admin" not in actor.role_names:
        raise ForbiddenError("Only the exporter or admin can update this document.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(doc, field, value)
    db.commit()
    db.refresh(doc)
    return doc


def create_certificate(
    db: Session, payload: QualityCertificateCreate, actor: User
) -> QualityCertificate:
    cert = QualityCertificate(
        export_order_id=payload.export_order_id,
        listing_id=payload.listing_id,
        certificate_type=payload.certificate_type.strip(),
        certificate_number=payload.certificate_number.strip(),
        issuing_authority=payload.issuing_authority.strip(),
        issued_on=payload.issued_on,
        valid_until=payload.valid_until,
        status="pending",
        document_url=payload.document_url,
        notes=payload.notes,
    )
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert
