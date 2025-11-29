import { useMemo } from 'react';
import type { Order } from '../types';

export interface OrderSearchResult {
  filteredOrders: Order[];
  paginatedOrders: Order[];
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

export function useOrderSearchFacade(
  orders: Order[],
  searchQuery: string,
  statusFilter: string,
  currentPage: number,
  itemsPerPage: number = 10
): OrderSearchResult {
  return useMemo(() => {
    const filteredOrders = orders.filter(order => {
      if (statusFilter !== 'all' && order.status !== statusFilter) {
        return false;
      }

      if (!searchQuery.trim()) {
        return true;
      }

      const query = searchQuery.toLowerCase().trim();

      // Search across multiple fields
      const matchesId = String(order.id).includes(query);
      const matchesStatus = order.status?.toLowerCase().includes(query);
      const matchesPriority = order.priority?.toLowerCase().includes(query);
      const matchesCustomerName = order.customer?.customer_name
        ?.toLowerCase()
        .includes(query);
      const matchesCustomerPhone = order.customer?.tel_num?.includes(query);
      const matchesTrackingCode = order.tracking_code
        ?.toLowerCase()
        .includes(query);
      const matchesWeight = String(order.total_weight).includes(query);

      return (
        matchesId ||
        matchesStatus ||
        matchesPriority ||
        matchesCustomerName ||
        matchesCustomerPhone ||
        matchesTrackingCode ||
        matchesWeight
      );
    });

    // Calculate pagination
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

    return {
      filteredOrders,
      paginatedOrders,
      totalPages,
      startIndex,
      endIndex,
    };
  }, [orders, searchQuery, statusFilter, currentPage, itemsPerPage]);
}
