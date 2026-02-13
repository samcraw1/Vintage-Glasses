from pydantic import BaseModel, EmailStr
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    is_pro: bool
    created_at: datetime


class TokenResponse(BaseModel):
    token: str
    user: UserResponse


class SubscriptionStatus(BaseModel):
    is_pro: bool
    expires_at: str | None = None


class SubscriptionVerify(BaseModel):
    receipt: str
