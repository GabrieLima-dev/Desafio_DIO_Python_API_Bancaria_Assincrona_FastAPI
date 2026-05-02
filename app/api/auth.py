from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_session
from app.models.account import Account
from app.models.user import User
from app.schemas.auth import LoginRequest, Token, UserCreate

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register_user(
    payload: UserCreate,
    session: AsyncSession = Depends(get_session),
) -> Token:
    existing_user = await session.scalar(
        select(User).where(User.username == payload.username)
    )
    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username already registered",
        )

    user = User(username=payload.username, password_hash=hash_password(payload.password))
    user.account = Account()
    session.add(user)
    await session.commit()
    return Token(access_token=create_access_token(subject=user.username))


@router.post("/login", response_model=Token)
async def login_user(
    payload: LoginRequest,
    session: AsyncSession = Depends(get_session),
) -> Token:
    user = await session.scalar(select(User).where(User.username == payload.username))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )

    return Token(access_token=create_access_token(subject=user.username))
