from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import ServiceCatalog, get_service_catalog, UserDep
from app.schemas.service import ServiceCreate, ServiceRead, ServicePriceUpdateAction, ServicePriceRead

router = APIRouter()
CatalogDep = Annotated[ServiceCatalog, Depends(get_service_catalog)]

@router.post("/", response_model=ServiceRead, status_code=201)
def create_service(
    schema: ServiceCreate,
    catalog: CatalogDep,
    user: UserDep
) -> ServiceRead:
    """Create a new IT/HR Service along with its initial cost cataloged."""
    try:
        return catalog.create_service(schema, user)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/{service_id}/prices", response_model=ServicePriceRead, status_code=201)
def update_service_price(
    service_id: int,
    action: ServicePriceUpdateAction,
    catalog: CatalogDep,
    user: UserDep
) -> ServicePriceRead:
    """Explicit domain action: Triggers SCD Type 2 logic to transition Service cost structure."""
    try:
        return catalog.update_service_price(service_id, action, user)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
