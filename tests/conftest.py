from __future__ import annotations

import os
import tempfile
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    fd, db_path = tempfile.mkstemp(suffix=".sqlite3")
    os.close(fd)
    os.environ["BANK_DATABASE_URL"] = f"sqlite+aiosqlite:///{db_path}"
    os.environ["BANK_JWT_SECRET_KEY"] = "test-secret-key"

    from app.core.config import get_settings

    get_settings.cache_clear()

    import app.db.session as db_session

    db_session.settings = get_settings()
    db_session.engine = db_session.create_async_engine(
        db_session.settings.database_url,
        future=True,
    )
    db_session.AsyncSessionLocal = db_session.async_sessionmaker(
        db_session.engine,
        expire_on_commit=False,
    )

    from app.main import app

    with TestClient(app) as test_client:
        yield test_client

    os.remove(db_path)
