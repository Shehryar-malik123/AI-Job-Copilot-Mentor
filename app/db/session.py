from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# Create standard SQLAlchemy synchronous engine
# pool_pre_ping=True helps detect and drop disconnected socket channels automatically
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

# Set up local session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Dependency to yield database sessions to FastAPI routes safely
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
