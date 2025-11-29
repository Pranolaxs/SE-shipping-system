import { useMemo } from 'react';
import type { Order } from '../types';

/**
 * Order statistics aggregation
 */
export interface OrderStats {
  total: number;
  pending: number;
  shipping: number;
  shipped: number;
  cancelled: number;
}


export function useOrderStatsFacade(orders: Order[]): OrderStats {
  return useMemo(() => {
    if (!orders || orders.length === 0) {
      return {
        total: 0,
        pending: 0,
        shipping: 0,
        shipped: 0,
        cancelled: 0,
      };
    }

    return {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      shipping: orders.filter(o => o.status === 'shipping').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
    };
  }, [orders]);
}
