from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field

# Shared Properties
class ServiceBase(BaseModel):
    service_code: str = Field(..., max_length=50)
    service_name: str = Field(..., max_length=255)
    is_bundle: bool = False

# Creation Schema
class ServiceCreate(ServiceBase):
    initial_unit_cost: Decimal = Field(..., max_digits=15, decimal_places=2, gt=0)
    currency_code: str = Field(default="USD", max_length=3)

# Return Schema
class ServiceRead(ServiceBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

# Price Return Schema
class ServicePriceRead(BaseModel):
    id: int
    service_id: int
    unit_cost: Decimal
    currency_code: str
    valid_from: datetime
    is_current: bool

    class Config:
        from_attributes = True

# Explicit Action Schema for SCD Type 2 Pricing Update
class ServicePriceUpdateAction(BaseModel):
    new_unit_cost: Decimal = Field(..., max_digits=15, decimal_places=2, gt=0)
    currency_code: str = Field(default="USD", max_length=3)
