export interface ClientCreate {
    name: string;
    account_code: string;
}

export interface ClientRead {
    id: number;
    name: string;
    account_code: string;
    is_active: boolean;
    created_at: string;
}

export interface ClientUpdateAction {
    is_active: boolean;
}

export interface ServiceCreate {
    service_code: string;
    service_name: string;
    is_bundle?: boolean;
    initial_unit_cost: number | string;
    currency_code?: string;
}

export interface ServiceRead {
    id: number;
    service_code: string;
    service_name: string;
    is_bundle: boolean;
    is_active: boolean;
}

export interface ServicePriceUpdateAction {
    new_unit_cost: number | string;
    currency_code?: string;
}

export interface OrderLineItemCreate {
    service_id: number;
    quantity: number;
}

export interface OrderCreateCommand {
    client_id: number;
    reference_no: string;
    line_items: OrderLineItemCreate[];
}

export interface OrderRead {
    id: number;
    client_id: number;
    reference_no: string;
    status: string;
    created_by: string;
    created_at: string;
}

export interface OrderApproveAction {
    status: string; // "APPROVED"
}
