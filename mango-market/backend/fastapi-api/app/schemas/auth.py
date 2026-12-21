from datetime import datetime
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

PublicRole = Literal["buyer", "farmer", "seller", "wholesaler", "retailer", "exporter", "importer", "transporter"]
AllRole = Literal[
    "buyer",
    "farmer",
    "seller",
    "wholesaler",
    "retailer",
    "exporter",
    "importer",
    "transporter",
    "storage_operator",
    "inspector",
    "admin",
]


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    phone: str = Field(min_length=8, max_length=20)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: PublicRole = "buyer"
    business_name: Optional[str] = Field(default=None, max_length=180)
    state: Optional[str] = Field(default=None, max_length=100)
    district: Optional[str] = Field(default=None, max_length=100)
    preferred_language: str = Field(default="en", max_length=15)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(min_length=20)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    phone: str
    email: Optional[EmailStr]
    preferred_language: str
    status: str
    roles: List[str]
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    preferred_language: Optional[str] = Field(default=None, max_length=15)
    business_name: Optional[str] = Field(default=None, max_length=180)
    state: Optional[str] = Field(default=None, max_length=100)
    district: Optional[str] = Field(default=None, max_length=100)
    address: Optional[str] = None
    bio: Optional[str] = None
    certifications: Optional[List[str]] = None
    specialties: Optional[List[str]] = None


class SellerProfileResponse(BaseModel):
    user_id: UUID
    name: str
    farm_name: Optional[str]
    business_type: str
    state: Optional[str]
    district: Optional[str]
    bio: Optional[str]
    certifications: List[str]
    specialties: List[str]
    response_time: Optional[str]
    acres_or_capacity: Optional[str]
    image_url: Optional[str]
    since_year: Optional[int]
    verification_status: str
    verified: bool
    listing_count: int = 0
