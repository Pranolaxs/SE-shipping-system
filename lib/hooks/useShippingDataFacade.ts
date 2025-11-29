import { useMemo } from 'react';
import { useShippings } from './useShippings';
import { useCars } from './useCars';
import { useCustomers } from './useCustomers';
import { useOrders } from './useOrders';
import type { Shipping, Car, Order, Customer, Driver } from '../types';

export interface EnrichedShipping extends Shipping {
  car?: Car;
  driver?: Driver;
  order?: Order;
  customer?: Customer;
}

export function useShippingDataFacade() {
  const { data: shippings, isLoading: loadingShippings, error, refetch } = useShippings();
  const { data: cars, isLoading: loadingCars } = useCars();
  const { data: customers, isLoading: loadingCustomers } = useCustomers();
  const { data: orders, isLoading: loadingOrders } = useOrders();

  const enrichedShippings = useMemo<EnrichedShipping[]>(() => {
    if (!shippings) return [];

    return shippings.map(shipping => {
      const car = cars?.find(c => c.id === shipping.car_id);
      const order = orders?.find(o => o.id === shipping.id);
      const customer = customers?.find(c => c.id === order?.customer_id);

      return {
        ...shipping,
        car,
        driver: car?.driver,
        order,
        customer,
      };
    });
  }, [shippings, cars, orders, customers]);

  const isLoading = loadingShippings || loadingCars || loadingCustomers || loadingOrders;

  return {
    enrichedShippings,
    isLoading,
    error,
    refetch,
    shippings,
    cars,
    customers,
    orders,
  };
}
