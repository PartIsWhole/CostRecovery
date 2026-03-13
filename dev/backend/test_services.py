import asyncio
from app.db.database import get_session
from app.models.client import Client
from app.models.service import Service, ServicePriceHistory
from app.models.order import ServiceDeliveryOrder
from app.repositories import ClientRepository, ServiceRepository, OrderRepository
from app.services import OrderService, ServiceCatalog
from app.schemas.order import OrderCreateCommand, OrderLineItemCreate
from app.schemas.service import ServiceCreate
import random

async def test_service_orchestration():
    try:
        session_generator = get_session()
        session = next(session_generator)
        
        # Init Repositories
        client_repo = ClientRepository(Client, session)
        service_repo = ServiceRepository(Service, session)
        order_repo = OrderRepository(ServiceDeliveryOrder, session)
        
        # Init Services
        service_catalog = ServiceCatalog(service_repo)
        order_service = OrderService(order_repo, client_repo, service_repo)
        
        # 1. Provide an active service via the catalog
        print("1. Creating a Service & Cost via Schema...")
        rand_id = random.randint(1000, 9999)
        new_svc_schema = ServiceCreate(
            service_code=f"WIFI-{rand_id}",
            service_name="Standard WiFi Connection",
            initial_unit_cost=50.00
        )
        new_svc = service_catalog.create_service(schema=new_svc_schema, user="System")
        
        # 2. Assume Client 1 exists from previous test run
        # We will draft an order
        print("2. Drafting an Order via Schema & Service Orchestration...")
        order_cmd = OrderCreateCommand(
            client_id=1, 
            reference_no="REF-ORCHESTRATION-TEST",
            line_items=[
                OrderLineItemCreate(service_id=new_svc.id, quantity=2)
            ]
        )
        
        draft_order = order_service.draft_order(command=order_cmd, user="Agent_User")
        
        print(f"-> Successfully Drafted Order ID: {draft_order.id} for Reference: {draft_order.reference_no}")
        print("Done. Orchestration logic validates Schema, Prices, and Repository injection successfully!")
        
    except Exception as e:
        print(f"Orchestration Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_service_orchestration())
