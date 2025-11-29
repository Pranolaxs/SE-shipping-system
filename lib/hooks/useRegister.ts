import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api';
import type { User } from '../types';

export interface RegisterUserRequest {
  username: string;
  password: string;
  role: 'staff' | 'driver';
  driver_id?: number;
}

// Register/Create user mutation
export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: RegisterUserRequest) => apiClient.register(userData),
    onSuccess: (data: User) => {
      // Invalidate users list if you have one
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}
