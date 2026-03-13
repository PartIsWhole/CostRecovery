from datetime import datetime
from pydantic import BaseModel, Field

# Represents a requested line item on an order
class OrderLineItemCreate(BaseModel):
    service_id: int
    quantity: int = Field(..., gt=0)

# Represents the Command action to Draft an Order
class OrderCreateCommand(BaseModel):
    client_id: int
    reference_no: str = Field(..., max_length=100)
    line_items: list[OrderLineItemCreate] = Field(..., min_length=1)

# Status Action schema 
class OrderApproveAction(BaseModel):
    # Depending on business rules, maybe they supply a signature or comments to approve
    # For now, it's just an explicit transition trigger
    status: str = Field(pattern="^APPROVED$")

class OrderRead(BaseModel):
    id: int
    client_id: int
    reference_no: str
    status: str
    created_by: str
    created_at: datetime
    
    class Config:
        from_attributes = True
