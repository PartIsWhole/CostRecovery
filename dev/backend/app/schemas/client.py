from datetime import datetime
from pydantic import BaseModel, Field

# Shared Properties
class ClientBase(BaseModel):
    name: str = Field(..., max_length=255)
    account_code: str = Field(..., max_length=50)

# Properties to receive on Client creation (Command Schema)
class ClientCreate(ClientBase):
    pass

# Properties to return to client (Query Schema)
class ClientRead(ClientBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Action Schema for explicit state change
class ClientUpdateAction(BaseModel):
    is_active: bool = Field(..., description="Set to false to disable the client account")
