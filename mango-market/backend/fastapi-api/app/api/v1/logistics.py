from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.exceptions import NotFoundError
from app.models.commerce import Order
from app.models.logistics import Market, MarketPrice, PriceAlert, Shipment
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.engagement import (
    PriceAlertCreate,
    PriceAlertResponse,
    ShipmentEventCreate,
    ShipmentEventResponse,
    ShipmentResponse,
    ShipmentUpdate,
)
from app.services import logistics_service

router = APIRouter(tags=["Logistics, Shipments & Market Prices"])


# --- Shipments & Tracking ---
@router.get("/shipments", response_model=List[ShipmentResponse])
def list_my_shipments(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Shipment).options(joinedload(Shipment.events))
    if "admin" not in current_user.role_names:
        order_ids = [
            o.id
            for o in db.query(Order.id)
            .filter(or_(Order.buyer_id == current_user.id, Order.seller_id == current_user.id))
            .all()
        ]
        query = query.filter(Shipment.order_id.in_(order_ids))
    return query.all()


@router.get("/shipments/{shipment_id}", response_model=ShipmentResponse)
def get_shipment(
    shipment_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return logistics_service.get_shipment_with_auth(db, shipment_id, current_user)


@router.get("/orders/{order_id}/shipment", response_model=ShipmentResponse)
def get_order_shipment(
    order_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    shipment = db.query(Shipment).filter(Shipment.order_id == order_id).first()
    if not shipment:
        raise NotFoundError("Shipment not found for this order.")
    return logistics_service.get_shipment_with_auth(db, shipment.id, current_user)


@router.patch("/shipments/{shipment_id}", response_model=ShipmentResponse)
def update_shipment(
    shipment_id: UUID,
    payload: ShipmentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return logistics_service.update_shipment(db, shipment_id, payload, current_user)


@router.post(
    "/shipments/{shipment_id}/events",
    response_model=ShipmentEventResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_shipment_event(
    shipment_id: UUID,
    payload: ShipmentEventCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return logistics_service.add_shipment_event(db, shipment_id, payload, current_user)


# --- Market Prices (read-only observations; source-labelled) ---
@router.get("/market-prices")
def list_market_prices(
    state: Optional[str] = Query(default=None),
    variety_id: Optional[UUID] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(MarketPrice).options(joinedload(MarketPrice.market))
    if variety_id:
        query = query.filter(MarketPrice.variety_id == variety_id)
    if state:
        query = query.join(Market).filter(Market.state.ilike(state.strip()))
    rows = query.order_by(MarketPrice.observed_at.desc()).limit(100).all()
    if not rows:
        return {
            "status": "not_configured",
            "message": "No live mandi feed observations ingested yet. Connect an approved AGMARKNET/e-NAM/OGD adapter.",
            "items": [],
        }
    return {
        "status": "ok",
        "items": [
            {
                "id": str(r.id),
                "market": r.market.name if r.market else None,
                "state": r.market.state if r.market else None,
                "district": r.market.district if r.market else None,
                "variety_id": str(r.variety_id) if r.variety_id else None,
                "min_price": float(r.min_price) if r.min_price is not None else None,
                "max_price": float(r.max_price) if r.max_price is not None else None,
                "modal_price": float(r.modal_price) if r.modal_price is not None else None,
                "currency": r.currency,
                "unit": r.unit,
                "source": r.source,
                "observed_at": r.observed_at.isoformat(),
                "ingested_at": r.ingested_at.isoformat(),
            }
            for r in rows
        ],
    }


# --- Price Alerts ---
@router.get("/price-alerts", response_model=List[PriceAlertResponse])
def list_price_alerts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(PriceAlert)
        .filter(PriceAlert.user_id == current_user.id)
        .order_by(PriceAlert.created_at.desc())
        .all()
    )


@router.post("/price-alerts", response_model=PriceAlertResponse, status_code=status.HTTP_201_CREATED)
def create_price_alert(
    payload: PriceAlertCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = PriceAlert(
        user_id=current_user.id,
        variety_id=payload.variety_id,
        market_id=payload.market_id,
        target_price=payload.target_price,
        direction=payload.direction,
        unit=payload.unit,
        is_active=True,
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


@router.delete("/price-alerts/{alert_id}", response_model=MessageResponse)
def delete_price_alert(
    alert_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = (
        db.query(PriceAlert)
        .filter(PriceAlert.id == alert_id, PriceAlert.user_id == current_user.id)
        .first()
    )
    if not alert:
        raise NotFoundError("Price alert not found.")
    db.delete(alert)
    db.commit()
    return MessageResponse(message="Price alert deleted.")
