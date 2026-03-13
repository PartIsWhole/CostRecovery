from datetime import datetime
from decimal import Decimal
from sqlalchemy import Column, types as sqlalchemy_types, Index, text
from sqlmodel import Field, SQLModel, Relationship

class Service(SQLModel, table=True):
    __tablename__ = "services"

    id: int | None = Field(default=None, primary_key=True)
    service_code: str = Field(max_length=50, nullable=False, unique=True)
    service_name: str = Field(max_length=255, nullable=False)
    is_bundle: bool | None = Field(default=False)
    is_active: bool | None = Field(default=True)

class ServiceComposition(SQLModel, table=True):
    __tablename__ = "service_composition"

    id: int | None = Field(default=None, primary_key=True)
    parent_service_id: int = Field(foreign_key="services.id", nullable=False)
    child_service_id: int = Field(foreign_key="services.id", nullable=False)
    quantity_included: int = Field(default=1, nullable=False)

    __table_args__ = (
        # Specify ON DELETE CASCADE for relationships
        # Note: SQLModel lacks a direct way to specify `ondelete` in `Field(foreign_key=...)`
        # for constraints, so this requires `sa_column` or altering tables later. 
        # For Alembic drift, we'll wait and let Alembic handle it or define it explicitly via sa_column.
    )

class ServicePriceHistory(SQLModel, table=True):
    __tablename__ = "service_price_history"

    id: int | None = Field(default=None, primary_key=True)
    service_id: int = Field(
        foreign_key="services.id", 
        nullable=False, 
        index=True
    )
    
    unit_cost: Decimal = Field(max_digits=15, decimal_places=2, nullable=False)
    currency_code: str | None = Field(
        default="USD", 
        sa_column=Column("currency_code", sqlalchemy_types.CHAR(length=3), default="USD")
    )
    
    valid_from: datetime | None = Field(default_factory=datetime.utcnow, nullable=False)
    valid_to: datetime | None = Field(default=None)
    is_current: bool | None = Field(default=True)

    __table_args__ = (
        Index(
            "unique_current_price",
            "service_id",
            unique=True,
            postgresql_where=text("is_current = true")
        ),
    )
