from app.repositories import OrderRepository, ClientRepository, ServiceRepository
from app.schemas.order import OrderCreateCommand, OrderApproveAction, OrderRead
from app.models.order import ServiceDeliveryOrder, ServiceDeliveryItem

class OrderService:
    def __init__(self, order_repo: OrderRepository, client_repo: ClientRepository, service_repo: ServiceRepository):
        self.order_repo = order_repo
        self.client_repo = client_repo
        self.service_repo = service_repo

    def draft_order(self, command: OrderCreateCommand, user: str) -> OrderRead:
        """Process an incoming Order Command and create line items with current pricing."""
        
        # 1. Validate Client
        client = self.client_repo.get(command.client_id)
        if not client or not client.is_active:
            raise ValueError("Client is invalid or inactive")

        # 2. Create the Order Parent
        order_data = {
            "client_id": command.client_id,
            "reference_no": command.reference_no,
            "status": "DRAFT",
            "created_by": user
        }
        order = self.order_repo.create(obj_in=order_data, changed_by=user)

        # 3. Create line items matching current prices
        # We don't perform bundle explosion here for brevity, but this is 
        # where ServiceComposition logic would expand line items
        for requested_item in command.line_items:
            # Get current active price metadata
            price_history = self.service_repo.get_current_price(requested_item.service_id)
            if not price_history:
                raise ValueError(f"Service {requested_item.service_id} has no active price mapping")
            
            line_item = ServiceDeliveryItem(
                order_id=order.id, # type: ignore
                order_created_at=order.created_at,
                service_id=requested_item.service_id,
                price_version_id=price_history.id, # type: ignore
                quantity=requested_item.quantity,
                applied_unit_cost=price_history.unit_cost
            )
            # The order_repo adds this line item into the session and emits a log
            self.order_repo.add_line_item(line_item, changed_by=user)

        # 4. Return formatted order
        return OrderRead.model_validate(order)

    def approve_order(self, order_id: int, action: OrderApproveAction, user: str) -> OrderRead:
        """Transitions an order status (Action Schema)."""
        # A true setup might need composite key lookups. Using dummy get() for illustration 
        # on the simplified `id` for logic demo.
        order = self.order_repo.get(order_id)
        if not order:
            raise ValueError("Order not found")
        
        if order.status != "DRAFT":
            raise ValueError("Only DRAFT orders can be approved")
            
        updated_order = self.order_repo.update(
            db_obj=order,
            obj_in={"status": action.status},
            changed_by=user
        )
        return OrderRead.model_validate(updated_order)
