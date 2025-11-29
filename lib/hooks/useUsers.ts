import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api';
import { CreateUserRequest, UpdateUserRequest, User } from '../types';

export const userKeys = {
    all: ['users'] as const,
    lists: () => [...userKeys.all, 'list'] as const,
    list: (filter: string) => [...userKeys.lists(), { filter }] as const,
    details: () => [...userKeys.all, 'detail'] as const,
    detail: (id: number) => [...userKeys.details(), id] as const,
};

export function useUsers() {
    return useQuery({
        queryKey: userKeys.lists(),
        queryFn: () => apiClient.getAllUsers(),
    });
}

export function useUser(id: number) {
    return useQuery({
        queryKey: userKeys.detail(id),
        queryFn: () => apiClient.getUser(id),
        enabled: !!id,
    });
}

export function useRegisterUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (user: CreateUserRequest) => apiClient.register(user),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        }
    });
}

export function useUpdateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, userData }: { id: number; userData: Partial<User> }) => 
            apiClient.updateUser(id, userData),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        }
    });
}

export function useDeleteUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => apiClient.deleteUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: userKeys.lists() });
        }
    });
}

