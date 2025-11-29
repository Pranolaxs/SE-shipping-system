import { useDeleteShipping } from './useShippings';
import { useToast } from '@/hooks/use-toast';

export function useShippingActionsFacade() {
  const deleteShippingMutation = useDeleteShipping();
  const { toast } = useToast();

  const deleteShipping = async (shippingId: number): Promise<boolean> => {

    const confirmed = confirm('Are you sure you want to delete this shipping?');
    if (!confirmed) {
      return false;
    }

    try {
      await deleteShippingMutation.mutateAsync(shippingId);

      toast({
        title: 'Success',
        description: 'Shipping deleted successfully',
      });

      return true;
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete shipping',
        variant: 'destructive',
      });

      return false;
    }
  };

  return {
    deleteShipping,
    isDeleting: deleteShippingMutation.isPending,
  };
}
