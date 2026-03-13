from typing import Generator, Annotated
from fastapi import Depends
from sqlmodel import Session

from app.db.database import get_session
from app.models.client import Client
from app.models.service import Service
from app.models.order import ServiceDeliveryOrder

from app.repositories import ClientRepository, ServiceRepository, OrderRepository
from app.services import ClientService, ServiceCatalog, OrderService

# 1. Database Session
SessionDep = Annotated[Session, Depends(get_session)]

# 2. Mock Current User
def get_current_user() -> str:
    """Mock user for audit logging."""
    return "API_User"

UserDep = Annotated[str, Depends(get_current_user)]

# 3. Repositories
def get_client_repo(session: SessionDep) -> ClientRepository:
    return ClientRepository(Client, session)

def get_service_repo(session: SessionDep) -> ServiceRepository:
    return ServiceRepository(Service, session)

def get_order_repo(session: SessionDep) -> OrderRepository:
    return OrderRepository(ServiceDeliveryOrder, session)

# 4. Services
def get_client_service(repo: ClientRepository = Depends(get_client_repo)) -> ClientService:
    return ClientService(repo)

def get_service_catalog(repo: ServiceRepository = Depends(get_service_repo)) -> ServiceCatalog:
    return ServiceCatalog(repo)

def get_order_service(
    order_repo: OrderRepository = Depends(get_order_repo),
    client_repo: ClientRepository = Depends(get_client_repo),
    service_repo: ServiceRepository = Depends(get_service_repo)
) -> OrderService:
    return OrderService(order_repo, client_repo, service_repo)
