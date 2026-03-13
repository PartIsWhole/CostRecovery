from datetime import datetime
from sqlmodel import Field, SQLModel
from sqlalchemy import Column
from sqlalchemy.dialects.postgresql import JSONB

class AuditLog(SQLModel, table=True):
    __tablename__ = "audit_logs"

    id: int | None = Field(default=None, primary_key=True)
    table_name: str = Field(max_length=50, nullable=False)
    row_id: int = Field(nullable=False)
    action_type: str = Field(max_length=20, nullable=False)
    
    # Store arbitrary JSON for old/new data records
    old_data: dict | None = Field(default=None, sa_column=Column(JSONB))
    new_data: dict | None = Field(
        default=None, 
        sa_column=Column(JSONB, index=True)
    )
    
    changed_by: str | None = Field(default=None, max_length=100)
    changed_at: datetime | None = Field(default_factory=datetime.utcnow)
