import psycopg
from sqlmodel import SQLModel, Session, create_engine

from .config import settings


def normalize_database_url(database_url: str) -> str:
    normalized = database_url.strip()
    if normalized.lower().startswith("psql "):
        normalized = normalized[5:].strip()
    if len(normalized) >= 2 and normalized[0] == normalized[-1] and normalized[0] in {"'", '"'}:
        normalized = normalized[1:-1]

    if normalized.startswith("postgres://"):
        return normalized.replace("postgres://", "postgresql://", 1)
    return normalized


database_url = normalize_database_url(settings.database_url)

if database_url.startswith("sqlite"):
    engine = create_engine(
        database_url,
        echo=False,
        connect_args={"check_same_thread": False},
    )
else:
    engine = create_engine(
        "postgresql+psycopg://",
        echo=False,
        creator=lambda: psycopg.connect(database_url),
    )


def init_db() -> None:
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session
