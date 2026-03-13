from app.repositories import ClientRepository
from app.schemas.client import ClientCreate, ClientRead, ClientUpdateAction
from app.models.client import Client

class ClientService:
    def __init__(self, repository: ClientRepository):
        self.repository = repository

    def create_client(self, schema: ClientCreate, user: str) -> ClientRead:
        """Create a new client with auditing."""
        # Optional: check if account_code already exists, raise explicit HTTP error here
        # For brevity, letting DB unique exception bubble up or catch it in the router
        client = self.repository.create(obj_in=schema, changed_by=user)
        return ClientRead.model_validate(client)

    def change_client_status(self, client_id: int, action: ClientUpdateAction, user: str) -> ClientRead:
        """Explicit state transition for Client active status."""
        client = self.repository.get(client_id)
        if not client:
            raise ValueError("Client not found")
        
        updated_client = self.repository.update(db_obj=client, obj_in=action, changed_by=user)
        return ClientRead.model_validate(updated_client)
