from app.repositories.service import ServiceRepository
from app.schemas.service import ServiceCreate, ServiceRead, ServicePriceRead, ServicePriceUpdateAction

class ServiceCatalog:
    def __init__(self, repository: ServiceRepository):
        self.repository = repository

    def create_service(self, schema: ServiceCreate, user: str) -> ServiceRead:
        """Creates a service and its initial pricing history atomically."""
        # create the service
        service_data = schema.model_dump(exclude={"initial_unit_cost", "currency_code"})
        service = self.repository.create(obj_in=service_data, changed_by=user)
        
        # apply the first explicit price 
        # (This is a 2 step commit because they are separate models but works via the repo wrapper)
        self.repository.update_price(
            service_id=service.id, # type: ignore
            new_unit_cost=float(schema.initial_unit_cost),
            changed_by=user,
            currency_code=schema.currency_code
        )
        return ServiceRead.model_validate(service)

    def update_service_price(self, service_id: int, action: ServicePriceUpdateAction, user: str) -> ServicePriceRead:
        """Orchestrates an explicit price update (SCD Type 2)"""
        service = self.repository.get(service_id)
        if not service:
            raise ValueError("Service not found")
            
        new_price = self.repository.update_price(
            service_id=service_id,
            new_unit_cost=float(action.new_unit_cost),
            changed_by=user,
            currency_code=action.currency_code
        )
        return ServicePriceRead.model_validate(new_price)
