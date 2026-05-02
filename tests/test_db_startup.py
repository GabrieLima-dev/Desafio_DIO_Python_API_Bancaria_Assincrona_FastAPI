import os
import tempfile

from sqlalchemy import create_engine, inspect, text


def test_startup_migrates_existing_transactions_table():
    fd, db_path = tempfile.mkstemp(suffix=".sqlite3")
    os.close(fd)

    engine = create_engine(f"sqlite:///{db_path}")
    with engine.begin() as connection:
        connection.execute(
            text(
                "CREATE TABLE transactions ("
                "id INTEGER PRIMARY KEY, "
                "account_id INTEGER NOT NULL, "
                "type VARCHAR(20) NOT NULL, "
                "amount NUMERIC(12, 2) NOT NULL, "
                "created_at DATETIME NOT NULL)"
            )
        )

    os.environ["BANK_DATABASE_URL"] = f"sqlite+aiosqlite:///{db_path}"

    from app.core.config import get_settings
    from app.db import session as db_session

    get_settings.cache_clear()
    db_session.settings = get_settings()
    db_session.engine = db_session.create_async_engine(
        db_session.settings.database_url,
        future=True,
    )

    import anyio
    from app.main import lifespan

    async def run_lifespan():
        async with lifespan(None):
            pass

    anyio.run(run_lifespan)

    sync_engine = create_engine(f"sqlite:///{db_path}")
    columns = [column["name"] for column in inspect(sync_engine).get_columns("transactions")]
    assert "balance_after" in columns

    os.remove(db_path)
