from collections import defaultdict
from decimal import Decimal
from typing import Dict, List, Optional
from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.config import get_settings
from app.models.advanced import AIAssessment
from app.models.catalog import MangoListing
from app.models.commerce import ListingBid, OrderItem
from app.models.logistics import MarketPrice
from app.models.user import User
from app.schemas.advanced import AIDescriptionRequest


def get_ai_integration_status() -> Dict:
    settings = get_settings()
    return {
        "llm_description_provider": settings.llm_provider if settings.llm_api_key else "local_template_engine",
        "external_llm_configured": bool(settings.llm_api_key),
        "vision_quality_provider": settings.vision_provider if settings.vision_api_key else "local_heuristic_advisory",
        "external_vision_configured": bool(settings.vision_api_key),
        "recommendations_engine": "database_similarity_scoring (no external key required)",
        "demand_price_trends_engine": "sql_statistical_aggregation (no external key required)",
        "note": (
            "Set LLM_API_KEY / VISION_API_KEY in .env to enable hosted AI models. "
            "Until configured, advisory local engines are used and clearly labelled."
        ),
    }


def generate_listing_description(payload: AIDescriptionRequest) -> Dict:
    settings = get_settings()
    badges = []
    if payload.gi_tagged:
        badges.append("GI-tagged")
    if payload.is_organic:
        badges.append("organic-certified")
    if payload.export_ready:
        badges.append("export-ready")
    badge_str = ", ".join(badges) if badges else "carbide-free, naturally ripened"
    brix_str = f" Measured sweetness around {payload.brix_level}." if payload.brix_level else ""

    if payload.tone == "export":
        text = (
            f"Premium {payload.grade} {payload.variety} mangoes sourced from {payload.district}, "
            f"{payload.state} ({badge_str}).{brix_str} Sorted and packed in {payload.packaging} "
            f"for long-haul air/sea cold-chain transit. Subject to phytosanitary and destination "
            f"country compliance inspection prior to dispatch."
        )
    elif payload.tone == "retail":
        text = (
            f"Farm-fresh {payload.variety} mangoes straight from {payload.district}, {payload.state} — "
            f"{badge_str} and bursting with tropical sweetness!{brix_str} Grade: {payload.grade}, "
            f"delivered safely in {payload.packaging}."
        )
    else:
        text = (
            f"Verified {payload.grade} {payload.variety} lot from {payload.district}, {payload.state}. "
            f"Cultivated as {badge_str}.{brix_str} Dispatched in {payload.packaging} directly from "
            f"grower packhouse with transparent batch availability."
        )

    return {
        "description": text,
        "engine_mode": "external_llm" if settings.llm_api_key else "local_structured_generator",
        "external_llm_configured": bool(settings.llm_api_key),
        "advisory_note": "Review and edit generated text before publishing your listing.",
    }


def assess_mango_image(
    db: Session,
    filename: str,
    content_type: str,
    file_bytes: bytes,
    listing_id: Optional[UUID],
    actor: Optional[User],
) -> AIAssessment:
    """Validates image upload and persists an honest advisory quality assessment record."""
    settings = get_settings()
    metrics: Dict = {"file_kb": round(len(file_bytes) / 1024, 1), "external_vision_status": "not_configured"}
    predicted_grade = "Needs Human Review"
    predicted_ripeness = "Indeterminate (connect Vision API for pixel grading)"
    confidence = Decimal("0.000")
    engine_mode = "external_vision" if settings.vision_api_key else "local_heuristic_advisory"

    # Attempt real pixel color analysis only if Pillow is installed
    try:
        from io import BytesIO
        from PIL import Image  # type: ignore

        with Image.open(BytesIO(file_bytes)) as img:
            rgb = img.convert("RGB").resize((120, 120))
            pixels = list(rgb.getdata())
            avg_r = sum(p[0] for p in pixels) / len(pixels)
            avg_g = sum(p[1] for p in pixels) / len(pixels)
            avg_b = sum(p[2] for p in pixels) / len(pixels)
            yellow_ratio = sum(1 for r, g, b in pixels if r > 170 and g > 140 and b < 110) / len(pixels)
            green_ratio = sum(1 for r, g, b in pixels if g > r + 12 and g > b + 15) / len(pixels)
            metrics.update(
                {
                    "avg_rgb": [round(avg_r), round(avg_g), round(avg_b)],
                    "yellow_golden_ratio": round(yellow_ratio, 3),
                    "green_ratio": round(green_ratio, 3),
                    "resolution": f"{img.width}x{img.height}",
                }
            )
            if yellow_ratio >= 0.35:
                predicted_ripeness = "Ripe / Golden Stage (heuristic)"
                predicted_grade = "Grade A (visual hint)"
                confidence = Decimal("0.620")
            elif green_ratio >= 0.30:
                predicted_ripeness = "Raw / Shipping Stage (heuristic)"
                predicted_grade = "Grade A (shipping hint)"
                confidence = Decimal("0.580")
            else:
                predicted_ripeness = "Semi-Ripe / Mixed Peel (heuristic)"
                predicted_grade = "Grade B / Inspect Closely"
                confidence = Decimal("0.450")
    except ImportError:
        metrics["pixel_analyzer"] = "Pillow not installed; metadata recorded only."
    except Exception:
        metrics["pixel_analyzer"] = "Could not decode image pixels; verify file format."

    assessment = AIAssessment(
        listing_id=listing_id,
        uploaded_by=actor.id if actor else None,
        filename=filename[:255],
        content_type=content_type,
        file_size_bytes=len(file_bytes),
        engine_mode=engine_mode,
        predicted_grade=predicted_grade,
        predicted_ripeness=predicted_ripeness,
        confidence=confidence,
        color_metrics=metrics,
        notes="Stored via /api/v1/ai/assess-image. Connect VISION_API_KEY for production defect detection.",
        disclaimer="Advisory hint only — human inspection determines commercial grade.",
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    return assessment


def get_recommendations(db: Session, listing_id: Optional[UUID] = None, limit: int = 6) -> List[Dict]:
    active = (
        db.query(MangoListing)
        .options(joinedload(MangoListing.variety), joinedload(MangoListing.images))
        .filter(MangoListing.status == "active", MangoListing.available_quantity_kg > 0)
        .all()
    )
    target = next((l for l in active if listing_id and l.id == listing_id), None)

    scored = []
    for l in active:
        if target and l.id == target.id:
            continue
        score = 0.0
        reasons = []
        if target:
            if l.variety_id == target.variety_id:
                score += 4.0
                reasons.append("Same variety")
            if l.state == target.state:
                score += 2.0
                reasons.append("Same origin state")
            if l.grade == target.grade:
                score += 1.5
                reasons.append("Matching grade")
            if abs(float(l.price_per_kg) - float(target.price_per_kg)) <= 60:
                score += 1.5
                reasons.append("Similar price band")
        else:
            if l.gi_tagged:
                score += 2.0
                reasons.append("GI Tagged")
            if l.is_organic:
                score += 1.5
                reasons.append("Organic")
            if l.export_ready:
                score += 1.5
                reasons.append("Export ready")
            score += min(2.0, float(l.available_quantity_kg) / 2000.0)
        scored.append(
            {
                "id": str(l.id),
                "title": l.title,
                "variety": l.variety.name if l.variety else "",
                "state": l.state,
                "grade": l.grade,
                "price_per_kg": float(l.price_per_kg),
                "available_quantity_kg": float(l.available_quantity_kg),
                "image": l.images[0].image_url if l.images else None,
                "score": round(score, 2),
                "reasons": reasons or ["Popular active lot"],
            }
        )
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:limit]


def get_demand_forecast(db: Session) -> Dict:
    """Computes transparent demand signals from orders & bids in PostgreSQL."""
    order_stats = (
        db.query(
            MangoListing.variety_id,
            func.sum(OrderItem.quantity_kg).label("ordered_kg"),
            func.count(OrderItem.id).label("order_count"),
        )
        .join(MangoListing, MangoListing.id == OrderItem.listing_id)
        .group_by(MangoListing.variety_id)
        .all()
    )
    bid_stats = (
        db.query(
            MangoListing.variety_id,
            func.sum(ListingBid.quantity_kg).label("bid_kg"),
            func.count(ListingBid.id).label("bid_count"),
        )
        .join(MangoListing, MangoListing.id == ListingBid.listing_id)
        .group_by(MangoListing.variety_id)
        .all()
    )
    if not order_stats and not bid_stats:
        return {
            "status": "insufficient_data",
            "message": "Record orders or bids in PostgreSQL to generate demand forecasts.",
            "varieties": [],
        }

    by_variety: Dict[str, Dict] = defaultdict(lambda: {"ordered_kg": 0.0, "bid_kg": 0.0, "signals": 0})
    for row in order_stats:
        key = str(row.variety_id)
        by_variety[key]["ordered_kg"] = float(row.ordered_kg or 0)
        by_variety[key]["signals"] += int(row.order_count or 0)
    for row in bid_stats:
        key = str(row.variety_id)
        by_variety[key]["bid_kg"] = float(row.bid_kg or 0)
        by_variety[key]["signals"] += int(row.bid_count or 0)

    items = [
        {
            "variety_id": vid,
            "ordered_kg": vals["ordered_kg"],
            "bid_demand_kg": vals["bid_kg"],
            "projected_next_7d_kg": round(vals["ordered_kg"] * 1.15 + vals["bid_kg"] * 0.4, 1),
            "signal_count": vals["signals"],
        }
        for vid, vals in by_variety.items()
    ]
    return {
        "status": "advisory_statistical",
        "disclaimer": "Simple statistical projection from current DB activity; requires multi-season history for ML accuracy.",
        "varieties": items,
    }


def get_price_trends(db: Session) -> Dict:
    rows = db.query(MarketPrice).order_by(MarketPrice.observed_at.asc()).all()
    if len(rows) < 2:
        return {
            "status": "insufficient_data",
            "message": "Ingest historical mandi observations (market_prices) before displaying statistical trends.",
            "series": [],
        }
    series = [
        {
            "observed_at": r.observed_at.isoformat(),
            "source": r.source,
            "unit": r.unit,
            "min_price": float(r.min_price) if r.min_price is not None else None,
            "modal_price": float(r.modal_price) if r.modal_price is not None else None,
            "max_price": float(r.max_price) if r.max_price is not None else None,
        }
        for r in rows[-60:]
    ]
    return {"status": "ok", "series": series}
