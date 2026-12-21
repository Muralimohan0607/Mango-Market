from fastapi import APIRouter

from app.api.v1 import (
    admin,
    ai,
    auth,
    bidding,
    cart_orders,
    catalog,
    cold_storage,
    engagement,
    exports,
    i18n,
    logistics,
    payments,
    users,
)

api_router = APIRouter()
api_router.include_router(i18n.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(catalog.router)
api_router.include_router(bidding.router)
api_router.include_router(cart_orders.router)
api_router.include_router(payments.router)
api_router.include_router(engagement.router)
api_router.include_router(logistics.router)
api_router.include_router(cold_storage.router)
api_router.include_router(ai.router)
api_router.include_router(exports.router)
api_router.include_router(admin.router)
