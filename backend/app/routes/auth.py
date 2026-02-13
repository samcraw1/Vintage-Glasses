import hashlib
import uuid
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, HTTPException

from ..config import settings
from ..models.user import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    SubscriptionStatus,
    SubscriptionVerify,
)

router = APIRouter()

# In-memory user store for MVP. Phase 2: Replace with database.
_users: dict[str, dict] = {}


def _hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def _create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=settings.JWT_EXPIRATION_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


@router.post("/register", response_model=TokenResponse)
async def register(data: UserCreate):
    # Check if email already exists
    for user in _users.values():
        if user["email"] == data.email:
            raise HTTPException(status_code=400, detail="Email already registered")

    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    _users[user_id] = {
        "id": user_id,
        "email": data.email,
        "password_hash": _hash_password(data.password),
        "is_pro": False,
        "created_at": now,
    }

    token = _create_token(user_id)

    return TokenResponse(
        token=token,
        user=UserResponse(
            id=user_id,
            email=data.email,
            is_pro=False,
            created_at=now,
        ),
    )


@router.post("/login", response_model=TokenResponse)
async def login(data: UserLogin):
    for user in _users.values():
        if user["email"] == data.email:
            if user["password_hash"] == _hash_password(data.password):
                token = _create_token(user["id"])
                return TokenResponse(
                    token=token,
                    user=UserResponse(
                        id=user["id"],
                        email=user["email"],
                        is_pro=user["is_pro"],
                        created_at=user["created_at"],
                    ),
                )
            else:
                raise HTTPException(status_code=401, detail="Invalid password")

    raise HTTPException(status_code=404, detail="User not found")


@router.get("/user/subscription", response_model=SubscriptionStatus)
async def get_subscription():
    # Phase 2: Verify subscription via RevenueCat webhook data
    return SubscriptionStatus(is_pro=False, expires_at=None)


@router.post("/user/subscription/verify", response_model=SubscriptionStatus)
async def verify_subscription(data: SubscriptionVerify):
    # Phase 2: Verify receipt with Apple/Google and RevenueCat
    return SubscriptionStatus(is_pro=False, expires_at=None)
