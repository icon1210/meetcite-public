from logging.config import fileConfig

from alembic import context
from app import models  # noqa: F401  (registers the tables on Base.metadata)
from app.db import Base, engine

if context.config.config_file_name is not None and context.config.attributes.get("configure_logger", True):
    fileConfig(context.config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    context.configure(url=str(engine.url), target_metadata=target_metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    sqlite = engine.dialect.name == "sqlite"
    with engine.connect() as connection:
        if sqlite:
            # On SQLite, batch_alter_table rebuilds a table (copy, DROP, rename). With foreign keys on
            # (app/db.py turns them on for every connection), dropping the old meetings table fires
            # ON DELETE CASCADE and empties every table that belongs to a meeting: transcripts,
            # speakers, summaries, decisions, action items. Foreign keys are therefore switched off
            # while migrating, as the Alembic docs advise, and checked afterwards. The PRAGMA has no
            # effect inside a transaction, so it is sent before the migration transaction starts.
            connection.exec_driver_sql("PRAGMA foreign_keys=OFF")
            connection.commit()
        context.configure(connection=connection, target_metadata=target_metadata, render_as_batch=sqlite)
        with context.begin_transaction():
            context.run_migrations()
        if sqlite:
            broken = connection.exec_driver_sql("PRAGMA foreign_key_check").fetchall()
            connection.exec_driver_sql("PRAGMA foreign_keys=ON")
            connection.commit()
            if broken:
                raise RuntimeError(f"Migration left {len(broken)} rows pointing at missing parents: {broken[:5]}")


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
