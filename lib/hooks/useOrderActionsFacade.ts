import { useUpdateOrder, useDeleteOrder, useUpdateOrderStatus } from './useOrders';
import { useToast } from '@/hooks/use-toast';
import type { OrderStatus } from '../types';

export interface OrderUpdateData {
  total_weight: number;
  priority: string;
  status: OrderStatus;
  customer_id: number;
}

export function useOrderActionsFacade() {
  const updateOrderMutation = useUpdateOrder();
  const deleteOrderMutation = useDeleteOrder();
  const updateOrderStatusMutation = useUpdateOrderStatus();
  const { toast } = useToast();

  const updateOrder = async (
    orderId: number,
    orderData: OrderUpdateData
  ): Promise<boolean> => {
    try {
      await updateOrderMutation.mutateAsync({
        id: orderId,
        order: orderData,
      });

      toast({
        title: 'Success',
        description: 'Order updated successfully',
      });

      return true;
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to update order. Please try again.',
        variant: 'destructive',
      });

      return false;
    }
  };

  const deleteOrder = async (orderId: number): Promise<boolean> => {
    try {
      await deleteOrderMutation.mutateAsync(orderId);

      toast({
        title: 'Success',
        description: 'Order deleted successfully',
      });

      return true;
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to delete order. Please try again.',
        variant: 'destructive',
      });

      return false;
    }
  };

  const updateOrderStatus = async (
    orderId: number,
    status: OrderStatus
  ): Promise<boolean> => {
    try {
      await updateOrderStatusMutation.mutateAsync({
        id: orderId,
        status,
      });

      toast({
        title: 'Success',
        description: `Order marked as ${status}`,
      });

      return true;
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to update order status. Please try again.',
        variant: 'destructive',
      });

      return false;
    }
  };

  return {
    updateOrder,
    deleteOrder,
    updateOrderStatus,
    isUpdating: updateOrderMutation.isPending,
    isDeleting: deleteOrderMutation.isPending,
    isUpdatingStatus: updateOrderStatusMutation.isPending,
  };
}
