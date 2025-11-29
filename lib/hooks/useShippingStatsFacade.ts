import { useMemo } from 'react';
import type { Shipping } from '../types';

export interface ShippingStats {
  planned: number;
  inTransit: number;
  completed: number;
  cancelled: number;
  total: number;
}

export function useShippingStatsFacade(shippings?: Shipping[]): ShippingStats {
  return useMemo(() => {
    if (!shippings || shippings.length === 0) {
      return {
        planned: 0,
        inTransit: 0,
        completed: 0,
        cancelled: 0,
        total: 0,
      };
    }

    return {
      planned: shippings.filter(s =>
        s.shipping_status?.toLowerCase().includes('planned')
      ).length,
      inTransit: shippings.filter(s =>
        s.shipping_status?.toLowerCase().includes('transit')
      ).length,
      completed: shippings.filter(s =>
        s.shipping_status?.toLowerCase().includes('completed')
      ).length,
      cancelled: shippings.filter(s =>
        s.shipping_status?.toLowerCase().includes('cancelled')
      ).length,
      total: shippings.length,
    };
  }, [shippings]);
}
