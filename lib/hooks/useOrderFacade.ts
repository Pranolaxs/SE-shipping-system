import { useState } from 'react';
import { useOrderDataFacade } from './useOrderDataFacade';
import { useOrderStatsFacade } from './useOrderStatsFacade';
import { useOrderSearchFacade } from './useOrderSearchFacade';
import { useOrderActionsFacade } from './useOrderActionsFacade';

export function useOrderFacade(itemsPerPage: number = 10) {

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    orders,
    isLoading,
    error,
    refetch,
    user,
    isDriver,
  } = useOrderDataFacade();

  const stats = useOrderStatsFacade(orders);

  const {
    filteredOrders,
    paginatedOrders,
    totalPages,
    startIndex,
    endIndex,
  } = useOrderSearchFacade(orders, searchQuery, statusFilter, currentPage, itemsPerPage);


  const {
    updateOrder,
    deleteOrder,
    updateOrderStatus,
    isUpdating,
    isDeleting,
    isUpdatingStatus,
  } = useOrderActionsFacade();


  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1); // Reset to first page on filter change
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCurrentPage(1);
  };

  return {
    orders,
    filteredOrders,
    paginatedOrders,
    isLoading,
    error,
    refetch,
    user,
    isDriver,

    stats,

    searchQuery,
    setSearchQuery: handleSearchChange,
    statusFilter,
    setStatusFilter: handleStatusFilterChange,
    clearFilters,

    currentPage,
    setCurrentPage,
    totalPages,
    startIndex,
    endIndex,
    itemsPerPage,

    updateOrder,
    deleteOrder,
    updateOrderStatus,
    isUpdating,
    isDeleting,
    isUpdatingStatus,
  };
}
