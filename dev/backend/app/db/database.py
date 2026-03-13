from sqlmodel import create_engine, Session

from app.core.config import settings

# Create the SQLModel engine
# The echo=True parameter is useful for debugging to see the generated SQL
engine = create_engine(settings.DATABASE_URL, echo=True)

def get_session():
    """
    Dependency to get a database session.
    Yields a standard SQLModel session to be used in FastAPI endpoints.
    """
    with Session(engine) as session:
        yield session
