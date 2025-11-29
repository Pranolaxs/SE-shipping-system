import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api';
import { CreateCarRequest, UpdateCarRequest } from '../types';

export const carKeys = {
    all: ['cars'] as const,
    lists: () => [...carKeys.all, 'list'] as const,
    list: (filter : string) => [...carKeys.lists(), { filter }] as const,
    details: () => [...carKeys.all, 'detail'] as const,
    detail: (id: number) => [...carKeys.details(), id] as const,
};

export function useCars() {
    return useQuery({
        queryKey: carKeys.lists(),
        queryFn: () => apiClient.getCars(),
    });
}

export function useCar(id: number) {
    return useQuery({
        queryKey: carKeys.detail(id),
        queryFn: () => apiClient.getCar(id),
        enabled: !!id,
    });
}

export function useCarByDriver(driverId: number) {
    return useQuery({
        queryKey: carKeys.list(`driverId=${driverId}`),
        queryFn: () => apiClient.getCarsByDriverId(driverId),
        enabled: !!driverId,
    });
}

export function useCarAvailable() {
    return useQuery({
        queryKey: carKeys.list('available'),
        queryFn: () => apiClient.getAvailableCars(),
    });
}

export function useCreateCar() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (car: CreateCarRequest) => apiClient.createCar(car),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: carKeys.lists() });
        },
    });
}

export function useUpdateCar(id: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (car: UpdateCarRequest) => apiClient.updateCar(id, car),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: carKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: carKeys.lists() });
        }
    });
}

export function useDeleteCar() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => apiClient.deleteCar(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: carKeys.lists() });
        }
    });
}