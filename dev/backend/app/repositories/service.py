from typing import Any
from datetime import datetime
from sqlmodel import select

from app.models.service import Service, ServiceComposition, ServicePriceHistory
from app.repositories.base import BaseRepository


class ServiceRepository(BaseRepository[Service]):
    def get_by_service_code(self, service_code: str) -> Service | None:
        statement = select(Service).where(Service.service_code == service_code)
        return self.session.exec(statement).first()

    def get_bundle_components(self, parent_service_id: int) -> list[ServiceComposition]:
        """Fetch all components associated with a bundle."""
        statement = select(ServiceComposition).where(
            ServiceComposition.parent_service_id == parent_service_id
        )
        return self.session.exec(statement).all()

    def update_price(
        self, service_id: int, new_unit_cost: float, changed_by: str, currency_code: str = "USD"
    ) -> ServicePriceHistory:
        """
        Implements SCD Type 2 logic for service pricing as required by GEMINI.md.
        Expires the old price record (is_current = false) and inserts a new one.
        """
        
        # 1. Expire old current price
        statement = select(ServicePriceHistory).where(
            ServicePriceHistory.service_id == service_id,
            ServicePriceHistory.is_current == True
        )
        old_price = self.session.exec(statement).first()
        
        now = datetime.utcnow()
        if old_price:
            old_data = old_price.model_dump(mode='json')
            
            old_price.is_current = False
            old_price.valid_to = now
            self.session.add(old_price)
            self.session.flush()
            
            new_data = old_price.model_dump(mode='json')
            
            # Emit audit manually since ServicePriceHistory isn't bound to generic Base setup directly here
            self._create_audit_log(
                row_id=old_price.id,
                action_type="UPDATE",
                changed_by=changed_by,
                old_data=old_data,
                new_data=new_data
            )

        # 2. Insert new price
        new_price = ServicePriceHistory(
            service_id=service_id,
            unit_cost=new_unit_cost,
            currency_code=currency_code,
            valid_from=now,
            valid_to=None,
            is_current=True,
        )
        self.session.add(new_price)
        self.session.flush()
        
        new_price_data = new_price.model_dump(mode='json')
        
        self._create_audit_log(
            row_id=new_price.id, # type: ignore
            action_type="INSERT",
            changed_by=changed_by,
            new_data=new_price_data
        )

        self.session.commit()
        self.session.refresh(new_price)
        return new_price

    def get_current_price(self, service_id: int) -> ServicePriceHistory | None:
        """Fetch the active price for the service."""
        statement = select(ServicePriceHistory).where(
            ServicePriceHistory.service_id == service_id,
            ServicePriceHistory.is_current == True
        )
        return self.session.exec(statement).first()
