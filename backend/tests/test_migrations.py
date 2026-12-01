"""Migrations must never delete users' data (defect D1, found 1 December 2026).

On SQLite, Alembic's batch mode rebuilds a table by copying it, dropping the old one and renaming the
copy. With foreign keys on, dropping the old meetings table fired ON DELETE CASCADE and emptied every
table belonging to a meeting during the 0003 -> 0004 upgrade. These tests migrate a populated database.
"""

import sqlite3
from collections.abc import Iterator
from pathlib import Path

import pytest

from alembic import command
from alembic.config import Config

BACKEND = Path(__file__).resolve().parent.parent
TABLES = [
    "users",
    "series",
    "meetings",
    "jobs",
    "speakers",
    "segments",
    "summaries",
    "decisions",
    "action_items",
    "claim_reviews",
    "evaluation_runs",
]


@pytest.fixture
def migrated_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[tuple[Config, Path]]:
    """A separate SQLite file with the app's own engine settings (foreign keys on), used by alembic/env.py."""
    import app.db as appdb

    path = tmp_path / "migrations.db"
    engine = appdb._make_engine(f"sqlite:///{path.as_posix()}")
    monkeypatch.setattr(appdb, "engine", engine)
    cfg = Config(str(BACKEND / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND / "alembic"))
    cfg.attributes["configure_logger"] = False
    yield cfg, path
    engine.dispose()


def _value(col_type: str, name: str) -> object:
    t = col_type.upper()
    if name == "id" or name.endswith("_id") or "INT" in t or "BOOL" in t:
        return 1
    if "FLOAT" in t or "REAL" in t:
        return 0.5
    if "DATE" in t or "TIME" in t:
        return "2026-11-01 10:00:00"
    if "JSON" in t:
        return "[]"
    return f"seed {name}"


def _seed(path: Path) -> None:
    """One row in every table that exists, all linked to user 1 and meeting 1."""
    con = sqlite3.connect(path)
    con.execute("PRAGMA foreign_keys=ON")
    for table in TABLES:
        cols = con.execute(f"PRAGMA table_info('{table}')").fetchall()
        if cols:
            names = [c[1] for c in cols]
            con.execute(
                f"INSERT INTO {table} ({','.join(names)}) VALUES ({','.join('?' * len(names))})",
                [_value(c[2], c[1]) for c in cols],
            )
    con.commit()
    con.close()


def _counts(path: Path) -> dict[str, int]:
    con = sqlite3.connect(path)
    out = {
        t: con.execute(f"SELECT COUNT(*) FROM '{t}'").fetchone()[0]
        for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type='table' AND name != 'alembic_version'")
    }
    con.close()
    return out


def test_upgrade_0003_to_head_keeps_every_row(migrated_db: tuple[Config, Path]) -> None:
    cfg, path = migrated_db
    command.upgrade(cfg, "0003")
    _seed(path)
    before = _counts(path)
    assert before["segments"] == 1 and before["summaries"] == 1
    command.upgrade(cfg, "head")
    after = _counts(path)
    assert {t: after[t] for t in before} == before


def test_0004_round_trip_keeps_every_row(migrated_db: tuple[Config, Path]) -> None:
    cfg, path = migrated_db
    command.upgrade(cfg, "head")
    _seed(path)
    before = _counts(path)
    command.downgrade(cfg, "0003")
    command.upgrade(cfg, "head")
    after = _counts(path)
    # Downgrading 0004 removes the series feature itself (its table), by design; nothing else may change.
    before.pop("series")
    assert {t: after[t] for t in before} == before


def test_foreign_keys_back_on_after_migrating(migrated_db: tuple[Config, Path]) -> None:
    import app.db as appdb

    cfg, _path = migrated_db
    command.upgrade(cfg, "head")
    with appdb.engine.connect() as conn:
        assert conn.exec_driver_sql("PRAGMA foreign_keys").scalar() == 1


def test_sqlite_uses_write_ahead_logging(migrated_db: tuple[Config, Path]) -> None:
    """Without WAL, 30 users uploading at once got 'database is locked' (load test, 1 December 2026)."""
    import app.db as appdb

    cfg, path = migrated_db
    command.upgrade(cfg, "head")
    with appdb.engine.connect() as conn:
        assert conn.exec_driver_sql("PRAGMA journal_mode").scalar() == "wal"
        assert conn.exec_driver_sql("PRAGMA synchronous").scalar() == 1  # NORMAL
    con = sqlite3.connect(path)  # WAL is stored in the file, so other tools (backups) see it too
    assert con.execute("PRAGMA journal_mode").fetchone()[0] == "wal"
    con.close()
