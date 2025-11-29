import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api';
import { CreateShippingRequest, UpdateShippingRequest } from '../types';

export const shippingKeys = {
    all: ['shippings'] as const,
    lists: () => [...shippingKeys.all, 'list'] as const,
    list: (filter : string) => [...shippingKeys.lists(), { filter }] as const,
    details: () => [...shippingKeys.all, 'detail'] as const,
    detail: (id: number) => [...shippingKeys.details(), id] as const,
};

export function useShippings() {
    return useQuery({
        queryKey: shippingKeys.lists(),
        queryFn: () => apiClient.getShippings(),
    });
}

export function useShipping(id: number) {
    return useQuery({
        queryKey: shippingKeys.detail(id),
        queryFn: () => apiClient.getShipping(id),
        enabled: !!id,
    });
}

export function useShippingsByDriver(driverId: number | undefined) {
    return useQuery({
        queryKey: shippingKeys.list(`driverId=${driverId}`),
        queryFn: () => {
            if (!driverId) {
                throw new Error('Driver ID is required');
            }
            return apiClient.getShippingsByDriverId(driverId);
        },
        enabled: !!driverId && driverId > 0,
    });
}

export function useCreateShipping() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (shipping: CreateShippingRequest) => apiClient.createShipping(shipping),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: shippingKeys.lists() });
            queryClient.invalidateQueries({ queryKey: ['orders'] });
        }
    });
}

export function useUpdateShipping(id: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (shipping: UpdateShippingRequest) => apiClient.updateShipping(id, shipping),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: shippingKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: shippingKeys.lists() });
        }
    });
}

export function useDeleteShipping() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => apiClient.deleteShipping(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: shippingKeys.lists() });
        }
    });
}