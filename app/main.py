from __future__ import annotations

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import OperationalError
from sqlalchemy import text

from app.api.accounts import router as accounts_router
from app.api.auth import router as auth_router
from app.api.health import router as health_router
from app.core.config import get_settings
from app.db.base import Base
from app.models import Account, Transaction, User

_ = (Account, Transaction, User)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None, None]:
    from app.db import session as db_session

    async with db_session.engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
        try:
            await connection.execute(
                text(
                    "ALTER TABLE transactions "
                    "ADD COLUMN balance_after NUMERIC(12, 2) NOT NULL DEFAULT 0"
                )
            )
        except OperationalError as error:
            if "duplicate column name" not in str(error).lower():
                raise
    yield


settings = get_settings()

app = FastAPI(
    title="Desafio: API Bancaria Assincrona com FastAPI",
    description="API para cadastro de depositos, saques e extrato com JWT Bearer.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(accounts_router)
