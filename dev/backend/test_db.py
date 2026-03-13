import asyncio
from sqlalchemy.orm import selectinload
from sqlmodel import select
from app.db.database import get_session
from app.models.client import Client

async def test_db():
    try:
        # Get session from generator
        session_generator = get_session()
        session = next(session_generator)
        
        # Test Query
        statement = select(Client)
        results = session.exec(statement).all()
        print(f"Current Clients: {results}")
        
    except Exception as e:
        print(f"DB Test Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_db())
