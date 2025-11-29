import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api';
import { CreateDriverRequest, UpdateDriverRequest } from '../types';

export const driverKeys = {
    all: ['drivers'] as const,
    lists: () => [...driverKeys.all, 'list'] as const,
    list: (filters: string) => [...driverKeys.lists(), { filters }] as const,
    details: () => [...driverKeys.all, 'detail'] as const,
    detail: (id: number) => [...driverKeys.details(), id] as const,
};

export function useDrivers() {
    return useQuery({
        queryKey: driverKeys.lists(),
        queryFn: () => apiClient.getDrivers(),
    });
}

export function useDriver(id: number) {
    return useQuery({
        queryKey: driverKeys.detail(id),
        queryFn: () => apiClient.getDriver(id),
        enabled: !!id,
    });
}

export function useCreateDriver() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (driver: CreateDriverRequest) => apiClient.createDriver(driver),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
        }
    });
}

export function useUpdateDriver(id: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (driver: UpdateDriverRequest) => apiClient.updateDriver(id, driver),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: driverKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
        }
    });
}

export function useDeleteDriver(id: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => apiClient.deleteDriver(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
        }
    });
}