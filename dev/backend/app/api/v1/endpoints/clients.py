from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import ClientService, get_client_service, UserDep
from app.schemas.client import ClientCreate, ClientRead, ClientUpdateAction

router = APIRouter()
ClientSvcDep = Annotated[ClientService, Depends(get_client_service)]

@router.post("/", response_model=ClientRead, status_code=201)
def create_client(
    schema: ClientCreate,
    service: ClientSvcDep,
    user: UserDep
) -> ClientRead:
    """Create a new UN-RSCE Client."""
    try:
        return service.create_client(schema, user)
    except Exception as e:
        # Better handled globally, but inline for explicit schema constraints demo
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{client_id}/status", response_model=ClientRead)
def change_client_status(
    client_id: int,
    action: ClientUpdateAction,
    service: ClientSvcDep,
    user: UserDep
) -> ClientRead:
    """Explicit domain action: Change the active status of a Client."""
    try:
        return service.change_client_status(client_id, action, user)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
