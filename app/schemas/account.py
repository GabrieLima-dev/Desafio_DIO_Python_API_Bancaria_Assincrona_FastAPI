from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class MoneyOperation(BaseModel):
    amount: Decimal = Field(gt=Decimal("0"), decimal_places=2)


class TransactionOut(BaseModel):
    id: int
    type: str
    amount: Decimal
    balance_after: Decimal
    created_at: datetime

    model_config = {"from_attributes": True}


class StatementOut(BaseModel):
    account_id: int
    balance: Decimal
    transactions: list[TransactionOut]
