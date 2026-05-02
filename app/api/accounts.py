from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.db.session import get_session
from app.models.account import Account
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.account import MoneyOperation, StatementOut

router = APIRouter(prefix="/accounts", tags=["accounts"])


async def get_user_account(session: AsyncSession, user: User) -> Account:
    account = await session.scalar(
        select(Account)
        .where(Account.user_id == user.id)
        .options(selectinload(Account.transactions))
    )
    if account is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conta não encontrada.",
        )
    return account


@router.get("/statement", response_model=StatementOut)
async def get_statement(
    session: AsyncSession = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> StatementOut:
    account = await get_user_account(session, current_user)
    return StatementOut(
        account_id=account.id,
        balance=account.balance,
        transactions=account.transactions,
    )


@router.post("/deposit", response_model=StatementOut)
async def deposit(
    payload: MoneyOperation,
    session: AsyncSession = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> StatementOut:
    account = await get_user_account(session, current_user)
    account.balance = Decimal(account.balance) + payload.amount
    session.add(
        Transaction(
            account_id=account.id,
            type="deposit",
            amount=payload.amount,
            balance_after=account.balance,
        )
    )
    await session.commit()
    return await get_statement(session, current_user)


@router.post("/withdraw", response_model=StatementOut)
async def withdraw(
    payload: MoneyOperation,
    session: AsyncSession = Depends(get_session),
    current_user: User = Depends(get_current_user),
) -> StatementOut:
    account = await get_user_account(session, current_user)
    if Decimal(account.balance) < payload.amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Saldo insuficiente.",
        )

    account.balance = Decimal(account.balance) - payload.amount
    session.add(
        Transaction(
            account_id=account.id,
            type="withdraw",
            amount=payload.amount,
            balance_after=account.balance,
        )
    )
    await session.commit()
    return await get_statement(session, current_user)
