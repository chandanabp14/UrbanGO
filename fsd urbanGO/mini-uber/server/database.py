from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.orm import Session

# --- DATABASE CONFIGURATION ---
# IMPORTANT: Replace with your actual PostgreSQL credentials if they are different.
DATABASE_URL = "postgresql://postgres:Abcd*1234@localhost/mini_uber"

# The engine is the entry point to the database.
engine = create_engine(DATABASE_URL)

# A session is the primary interface for all database operations.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for our SQLAlchemy models to inherit from.
Base = declarative_base()

# --- DEPENDENCY FOR FASTAPI ---
def get_db():
    """
    A dependency function for FastAPI endpoints. It creates a new database
    session for each request and ensures it's closed afterward.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()