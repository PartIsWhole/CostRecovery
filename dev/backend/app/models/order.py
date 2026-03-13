from datetime import datetime
from decimal import Decimal
from sqlalchemy import Column, Computed
from sqlmodel import Field, SQLModel

class ServiceDeliveryOrder(SQLModel, table=True):
    __tablename__ = "service_delivery_orders"

    id: int | None = Field(default=None, primary_key=True, sa_column_kwargs={"autoincrement": True})
    client_id: int = Field(nullable=False)
    reference_no: str = Field(max_length=100, nullable=False)
    status: str | None = Field(default="DRAFT", max_length=20)
    created_by: str = Field(max_length=100, nullable=False)
    
    # Needs to be part of the primary key for partitioning logic 
    created_at: datetime = Field(default_factory=datetime.utcnow, primary_key=True)

class ServiceDeliveryItem(SQLModel, table=True):
    __tablename__ = "service_delivery_items"

    id: int | None = Field(default=None, primary_key=True, sa_column_kwargs={"autoincrement": True})
    order_id: int = Field(nullable=False)
    
    # Needs to be part of the PK for partitioning logic, and a part of the composite FK
    order_created_at: datetime = Field(nullable=False, primary_key=True)
    
    service_id: int = Field(nullable=False)
    price_version_id: int = Field(nullable=False)
    
    quantity: int = Field(nullable=False)
    applied_unit_cost: Decimal = Field(max_digits=15, decimal_places=2, nullable=False)
    
    # Generated columns should be read-only in SQLModel
    line_total: Decimal | None = Field(
        default=None, 
        sa_column=Column(Computed("quantity * applied_unit_cost"), max_digits=15, decimal_places=2)
    )
