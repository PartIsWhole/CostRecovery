from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import OrderService, get_order_service, UserDep
from app.schemas.order import OrderCreateCommand, OrderRead, OrderApproveAction

router = APIRouter()
OrderSvcDep = Annotated[OrderService, Depends(get_order_service)]

@router.post("/", response_model=OrderRead, status_code=201)
def draft_order(
    command: OrderCreateCommand,
    service: OrderSvcDep,
    user: UserDep
) -> OrderRead:
    """Explicitly draft an Order using a Command Schema (includes resolving SCD Type 2 prices)."""
    try:
        return service.draft_order(command, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{order_id}/approve", response_model=OrderRead)
def approve_order(
    order_id: int,
    action: OrderApproveAction,
    service: OrderSvcDep,
    user: UserDep
) -> OrderRead:
    """Explicit domain action: Approve the Order Draft."""
    try:
        return service.approve_order(order_id, action, user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
