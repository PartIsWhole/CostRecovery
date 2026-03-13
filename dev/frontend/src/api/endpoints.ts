import { apiClient } from './client';
import type {
    ClientCreate, ClientRead, ClientUpdateAction,
    ServiceCreate, ServiceRead, ServicePriceUpdateAction,
    OrderCreateCommand, OrderRead, OrderApproveAction
} from '../types/schema';

export const endpoints = {
    // Clients
    createClient: async (data: ClientCreate) => {
        const response = await apiClient.post<ClientRead>('/api/v1/clients/', data);
        return response.data;
    },
    changeClientStatus: async (clientId: number, data: ClientUpdateAction) => {
        const response = await apiClient.put<ClientRead>(`/api/v1/clients/${clientId}/status`, data);
        return response.data;
    },

    // Services
    createService: async (data: ServiceCreate) => {
        const response = await apiClient.post<ServiceRead>('/api/v1/services/', data);
        return response.data;
    },
    updateServicePrice: async (serviceId: number, data: ServicePriceUpdateAction) => {
        const response = await apiClient.post(`/api/v1/services/${serviceId}/prices`, data);
        return response.data;
    },

    // Orders
    draftOrder: async (data: OrderCreateCommand) => {
        const response = await apiClient.post<OrderRead>('/api/v1/orders/', data);
        return response.data;
    },
    approveOrder: async (orderId: number, data: OrderApproveAction) => {
        const response = await apiClient.put<OrderRead>(`/api/v1/orders/${orderId}/approve`, data);
        return response.data;
    }
};
