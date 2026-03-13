from typing import Any
from sqlmodel import select

from app.models.client import Client
from app.repositories.base import BaseRepository


class ClientRepository(BaseRepository[Client]):
    def get_by_account_code(self, account_code: str) -> Client | None:
        statement = select(Client).where(Client.account_code == account_code)
        return self.session.exec(statement).first()
