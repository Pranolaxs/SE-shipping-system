import { useState } from 'react';
import { useShippingDataFacade } from './useShippingDataFacade';
import { useShippingStatsFacade } from './useShippingStatsFacade';
import { useShippingSearchFacade } from './useShippingSearchFacade';
import { useShippingActionsFacade } from './useShippingActionsFacade';

export function useShippingFacade() {
  const [search, setSearch] = useState('');

  const {
    enrichedShippings,
    isLoading,
    error,
    refetch,
    cars,
    customers,
    orders,
  } = useShippingDataFacade();

  const stats = useShippingStatsFacade(enrichedShippings);
  const filteredShippings = useShippingSearchFacade(enrichedShippings, search);
  const { deleteShipping, isDeleting } = useShippingActionsFacade();

  return {
    // Enriched data
    enrichedShippings,
    filteredShippings,
    isLoading,
    error,
    refetch,

    cars,
    customers,
    orders,

    stats,

    search,
    setSearch,

    deleteShipping,
    isDeleting,
  };
}
