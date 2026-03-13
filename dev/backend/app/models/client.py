from datetime import datetime
from sqlmodel import Field, SQLModel

class Client(SQLModel, table=True):
    __tablename__ = "clients"

    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(max_length=255, nullable=False)
    account_code: str = Field(max_length=50, nullable=False, unique=True)
    is_active: bool | None = Field(default=True)
    created_at: datetime | None = Field(default_factory=datetime.utcnow)
