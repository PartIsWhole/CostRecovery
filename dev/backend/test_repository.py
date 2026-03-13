import asyncio
from sqlmodel import select
from app.db.database import get_session
from app.models.client import Client
from app.models.audit import AuditLog
from app.repositories.client import ClientRepository
import random

async def test_repository_audit():
    try:
        session_generator = get_session()
        session = next(session_generator)
        repository = ClientRepository(Client, session)

        # Create a new dummy client to trigger an insert
        random_suffix = random.randint(1000, 9999)
        new_client_data = {
            "name": f"Test Agent {random_suffix}",
            "account_code": f"AGENT-{random_suffix}",
            "is_active": True
        }
        
        print("1. Creating Client via Repository...")
        new_client = repository.create(obj_in=new_client_data, changed_by="Agent_Antigravity")
        print(f"-> Created Client ID: {new_client.id}")
        
        # Verify an AuditLog was created atomically
        print("2. Verifying AuditLog Generation...")
        statement = select(AuditLog).where(
            AuditLog.table_name == "clients",
            AuditLog.row_id == new_client.id,
            AuditLog.action_type == "INSERT"
        )
        logs = session.exec(statement).all()
        
        for log in logs:
            print(f"-> Found Audit Log: ID={log.id}, action={log.action_type}, new_data={log.new_data}")
            
    except Exception as e:
        print(f"Repository Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_repository_audit())
