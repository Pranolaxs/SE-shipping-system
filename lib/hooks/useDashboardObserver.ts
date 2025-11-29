import { useEffect, useState } from 'react';
import { DashboardObserver, DashboardStats } from '../services/analytics';
import { Customer, Order, Shipping, Car, Driver } from '../types';

// Singleton instance of the observer
let observerInstance: DashboardObserver | null = null;

function getObserverInstance(): DashboardObserver {
  if (!observerInstance) {
    observerInstance = new DashboardObserver();
  }
  return observerInstance;
}


export function useDashboardObserver(
  customers?: Customer[],
  orders?: Order[],
  shippings?: Shipping[],
  cars?: Car[],
  drivers?: Driver[]
): DashboardStats | null {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const observer = getObserverInstance();

  // Subscribe to observer and update data whenever inputs change
  useEffect(() => {
    console.log('useDashboardObserver: Setting up subscription...');
    
    // Subscribe to stats updates
    const unsubscribe = observer.subscribe((newStats) => {
      console.log('useDashboardObserver: Received stats update');
      setStats(newStats);
    });

    // Update observer with current data
    observer.updateData(
      customers || [],
      orders || [],
      shippings || [],
      cars || [],
      drivers || []
    );

    // Cleanup subscription on unmount
    return () => {
      console.log('useDashboardObserver: Unsubscribing...');
      unsubscribe();
    };
  }, [customers, orders, shippings, cars, drivers, observer]);

  return stats;
}


export function useObserverDebugInfo() {
  const observer = getObserverInstance();
  
  return {
    subscriberCount: observer.getSubscriberCount(),
    currentStats: observer.getCurrentStats(),
  };
}
