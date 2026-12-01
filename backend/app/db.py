"""Database engine and session handling (SQLAlchemy 2)."""

from collections.abc import Iterator

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    pass


def _make_engine(url: str) -> Engine:
    if url.startswith("sqlite"):
        # timeout: how long a writer waits for another writer's lock before "database is locked" (default 5 s).
        engine = create_engine(url, connect_args={"check_same_thread": False, "timeout": 30})

        @event.listens_for(engine, "connect")
        def _sqlite_setup(dbapi_conn, _record):  # type: ignore[no-untyped-def]
            # SQLite ignores foreign keys unless asked, which would break cascading deletes.
            dbapi_conn.execute("PRAGMA foreign_keys=ON")
            # Write-ahead logging: readers no longer block the writer or each other. In the default
            # journal mode, 30 users uploading at once got "database is locked" (load test, 1 Dec 2026).
            # NORMAL sync is the documented safe pairing with WAL (no corruption on power loss).
            dbapi_conn.execute("PRAGMA journal_mode=WAL")
            dbapi_conn.execute("PRAGMA synchronous=NORMAL")

        return engine
    return create_engine(url, pool_pre_ping=True)


engine = _make_engine(get_settings().database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
