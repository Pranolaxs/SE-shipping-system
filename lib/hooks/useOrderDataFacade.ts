import { useOrders, useOrdersByDriver } from './useOrders';
import { useAuth } from '@/lib/auth-context';

export function useOrderDataFacade() {
  const { user } = useAuth();
  const isDriver = user?.role === 'driver';
  const driverId = user?.driver_id;

  // Fetch data based on role
  const {
    data: allOrders,
    isLoading: isLoadingAllOrders,
    error: allOrdersError,
    refetch: refetchAllOrders,
  } = useOrders();

  const {
    data: driverOrders,
    isLoading: isLoadingDriverOrders,
    error: driverOrdersError,
    refetch: refetchDriverOrders,
  } = useOrdersByDriver(driverId);

  const orders = isDriver ? driverOrders : allOrders;
  const isLoading = isDriver ? isLoadingDriverOrders : isLoadingAllOrders;
  const error = isDriver ? driverOrdersError : allOrdersError;
  const refetch = isDriver ? refetchDriverOrders : refetchAllOrders;

  return {
    orders: orders || [],
    isLoading,
    error,
    refetch,
    // User context
    user,
    isDriver,
  };
}
