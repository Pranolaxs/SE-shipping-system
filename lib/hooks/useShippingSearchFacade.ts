import { useMemo } from 'react';
import type { EnrichedShipping } from './useShippingDataFacade';

export function useShippingSearchFacade(
  enrichedShippings: EnrichedShipping[],
  searchTerm: string
): EnrichedShipping[] {
  return useMemo(() => {
    if (!searchTerm || searchTerm.trim() === '') {
      return enrichedShippings;
    }

    const lowerSearch = searchTerm.toLowerCase();

    return enrichedShippings.filter(shipping => {
      // Search by shipping ID
      if (String(shipping.id).includes(searchTerm)) {
        return true;
      }

      // Search by shipping status
      if (shipping.shipping_status?.toLowerCase().includes(lowerSearch)) {
        return true;
      }

      // Search by customer name
      if (shipping.customer?.customer_name?.toLowerCase().includes(lowerSearch)) {
        return true;
      }

      // Search by vehicle license plate
      if (shipping.car?.license_plate?.toLowerCase().includes(lowerSearch)) {
        return true;
      }

      return false;
    });
  }, [enrichedShippings, searchTerm]);
}
