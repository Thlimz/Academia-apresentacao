import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker


def _resolve_db_url() -> str:
    url = os.getenv("DATABASE_URL")
    if url:
        return url
    # Use backend/ directory so path is stable regardless of CWD
    local = Path(__file__).parent / "axke.db"
    try:
        local.touch(exist_ok=True)
        return f"sqlite:///{local}"
    except (PermissionError, OSError):
        return "sqlite:////tmp/axke.db"


DATABASE_URL = _resolve_db_url()

# Algumas plataformas (ex: Vercel, Railway, Heroku) passam postgres:// em vez de postgresql://
# O SQLAlchemy exige postgresql://
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
