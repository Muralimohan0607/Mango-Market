"""Idempotent PostgreSQL development seeder for Mango Market.

Usage (after PostgreSQL is running and `alembic upgrade head` succeeds):
    set SEED_DEMO_PASSWORD=YourStrongPassword!
    python scripts/seed_dev_data.py

NEVER hardcodes passwords, API keys, or payment secrets.
"""

from datetime import date, timedelta
from decimal import Decimal
import getpass
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.database import get_session_factory
from app.core.security import hash_password
from app.models.advanced import StorageFacility
from app.models.catalog import InventoryMovement, ListingImage, MangoListing, MangoVariety, ProductCategory
from app.models.engagement import NotificationPreference
from app.models.user import BuyerProfile, FarmerProfile, User, UserRole


def get_seed_password() -> str:
    env_pw = os.environ.get("SEED_DEMO_PASSWORD", "").strip()
    if env_pw:
        if len(env_pw) < 8:
            raise SystemExit("SEED_DEMO_PASSWORD must be at least 8 characters long.")
        return env_pw
    pw = getpass.getpass("Enter password to assign to seeded dev accounts (min 8 chars): ").strip()
    if len(pw) < 8:
        raise SystemExit("Password must be at least 8 characters long.")
    return pw


def upsert_user(db, email: str, phone: str, full_name: str, role: str, password_hash: str, state: str, district: str, business: str):
    user = db.query(User).filter(User.email == email).first()
    if user:
        return user
    user = User(
        full_name=full_name,
        email=email,
        phone=phone,
        password_hash=password_hash,
        status="active",
        preferred_language="en",
    )
    db.add(user)
    db.flush()
    db.add(UserRole(user_id=user.id, role=role))
    db.add(NotificationPreference(user_id=user.id))
    if role in ("farmer", "seller", "wholesaler", "exporter"):
        db.add(
            FarmerProfile(
                user_id=user.id,
                farm_name=business,
                business_type=role,
                state=state,
                district=district,
                verification_status="verified",
                since_year=2018,
                bio=f"Seeded {role} profile for {business} in {district}, {state}.",
            )
        )
    else:
        db.add(
            BuyerProfile(
                user_id=user.id,
                business_name=business,
                buyer_type=role,
                state=state,
                district=district,
            )
        )
    return user


def main() -> None:
    pw_hash = hash_password(get_seed_password())
    db = get_session_factory()()
    try:
        farmer = upsert_user(
            db, "farmer@mangomarket.local", "+91 98000 00001",
            "Rajesh Desai", "farmer", pw_hash,
            "Maharashtra", "Ratnagiri", "Konkan Crown Orchards",
        )
        seller = upsert_user(
            db, "seller@mangomarket.local", "+91 98000 00002",
            "Venkata Reddy", "seller", pw_hash,
            "Andhra Pradesh", "NTR (Vijayawada)", "Krishna Fresh Agro Exports",
        )
        upsert_user(
            db, "buyer@mangomarket.local", "+91 98000 00003",
            "Aarav Sharma", "buyer", pw_hash,
            "Karnataka", "Bengaluru Urban", "FreshBasket Produce Co.",
        )
        upsert_user(
            db, "admin@mangomarket.local", "+91 98000 00004",
            "Platform Admin", "admin", pw_hash,
            "Karnataka", "Bengaluru Urban", "Mango Market Ops",
        )

        # Ensure sample listings exist
        alphonso = db.query(MangoVariety).filter(MangoVariety.name == "Alphonso").first()
        banganapalli = db.query(MangoVariety).filter(MangoVariety.name == "Banganapalli").first()
        fresh_cat = db.query(ProductCategory).filter(ProductCategory.slug == "fresh-table").first()

        for owner, var, title, price, qty, st, dist, img in [
            (farmer, alphonso, "GI Ratnagiri Alphonso — Export A+ Crates", Decimal("340"), Decimal("2400"), "Maharashtra", "Ratnagiri", "/images/alphonso.jpg"),
            (seller, banganapalli, "Nuzvid Banganapalli — Pre-Cooled Retail Lot", Decimal("118"), Decimal("12000"), "Andhra Pradesh", "NTR (Vijayawada)", "/images/banganapalli.jpg"),
        ]:
            if var and not db.query(MangoListing).filter(MangoListing.title == title).first():
                lot = MangoListing(
                    farmer_id=owner.id,
                    variety_id=var.id,
                    category_id=fresh_cat.id if fresh_cat else None,
                    title=title,
                    description=f"Seeded verified harvest lot from {dist}, {st}.",
                    state=st,
                    district=dist,
                    quantity_kg=qty,
                    available_quantity_kg=qty,
                    min_order_kg=Decimal("10"),
                    price_per_kg=price,
                    grade="Export A+" if var.name == "Alphonso" else "Grade A",
                    harvest_date=date.today(),
                    available_until=date.today() + timedelta(days=30),
                    gi_tagged=True,
                    export_ready=True,
                    status="active",
                )
                db.add(lot)
                db.flush()
                db.add(ListingImage(listing_id=lot.id, image_url=img, sort_order=0))
                db.add(
                    InventoryMovement(
                        listing_id=lot.id,
                        actor_id=owner.id,
                        movement_type="initial",
                        quantity_delta_kg=qty,
                        balance_after_kg=qty,
                        note="Seeded initial inventory",
                    )
                )

        if not db.query(StorageFacility).filter(StorageFacility.name == "Konkan ColdPack & Ripening Hub").first():
            db.add(
                StorageFacility(
                    owner_id=farmer.id,
                    name="Konkan ColdPack & Ripening Hub",
                    facility_type="cold_storage",
                    address="MIDC Agro Park, Plot C-14, Ratnagiri",
                    state="Maharashtra",
                    district="Ratnagiri",
                    capacity_kg=Decimal("80000"),
                    available_capacity_kg=Decimal("52000"),
                    rate_per_kg_per_day=Decimal("0.65"),
                    min_temp_c=Decimal("12.0"),
                    max_temp_c=Decimal("14.0"),
                    temperature_controlled=True,
                    certifications=["APEDA Approved", "ISO 22000"],
                    status="active",
                )
            )

        db.commit()
        print("Seeded Mango Market development data into PostgreSQL successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
