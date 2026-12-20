"""
Auth Router — register, login, refresh, logout, /me endpoints.
"""

import hashlib
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from slowapi import Limiter
from slowapi.util import get_remote_address

from database.engine import get_db
from database import crud
from .schemas import (
    UserRegister, UserLogin, Token, TokenRefresh, UserResponse
)
from .dependencies import (
    hash_password, verify_password,
    create_access_token, create_refresh_token,
    decode_token, get_current_user,
)
from database.models import User

router = APIRouter()
auth_limiter = Limiter(key_func=get_remote_address, default_limits=["10/minute"])


def _hash_for_storage(token: str) -> str:
    """SHA-256 hash of the refresh token stored in DB (never store raw tokens)."""
    return hashlib.sha256(token.encode()).hexdigest()


# ─── Register ─────────────────────────────────────────────────────────────────
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new user account",
)
@auth_limiter.limit("5/minute")
async def register(request: Request, payload: UserRegister, db: AsyncSession = Depends(get_db)):
    existing = await crud.get_user_by_email(db, payload.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )
    user = await crud.create_user(
        db,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
    )
    await db.commit()
    return UserResponse.model_validate(user)


# ─── Login ────────────────────────────────────────────────────────────────────
@router.post(
    "/login",
    response_model=Token,
    summary="Authenticate and receive JWT tokens",
)
@auth_limiter.limit("10/minute")
async def login(request: Request, payload: UserLogin, db: AsyncSession = Depends(get_db)):
    user = await crud.get_user_by_email(db, payload.email)
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled",
        )
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)

    # Persist hashed refresh token
    await crud.update_refresh_token(db, user.id, _hash_for_storage(refresh_token))
    await db.commit()

    return Token(access_token=access_token, refresh_token=refresh_token)


# ─── Refresh ──────────────────────────────────────────────────────────────────
@router.post(
    "/refresh",
    response_model=Token,
    summary="Rotate refresh token and get new access token",
)
@auth_limiter.limit("10/minute")
async def refresh(request: Request, payload: TokenRefresh, db: AsyncSession = Depends(get_db)):
    token_data = decode_token(payload.refresh_token, expected_type="refresh")
    user = await crud.get_user_by_id(db, token_data.user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    # Validate stored refresh token hash
    expected_hash = _hash_for_storage(payload.refresh_token)
    if user.refresh_token_hash != expected_hash:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has been invalidated",
        )

    new_access = create_access_token(user.id)
    new_refresh = create_refresh_token(user.id)
    await crud.update_refresh_token(db, user.id, _hash_for_storage(new_refresh))
    await db.commit()

    return Token(access_token=new_access, refresh_token=new_refresh)


# ─── Logout ───────────────────────────────────────────────────────────────────
@router.post(
    "/logout",
    summary="Invalidate current session (clears refresh token)",
)
@auth_limiter.limit("10/minute")
async def logout(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await crud.update_refresh_token(db, current_user.id, None)
    await db.commit()
    return {"detail": "Logged out successfully"}


# ─── Me ───────────────────────────────────────────────────────────────────────
@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current authenticated user's profile",
)
@auth_limiter.limit("60/minute")
async def get_me(request: Request, current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)
